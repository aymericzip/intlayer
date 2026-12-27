import { beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  assertPublicReadReferences,
  isDatabaseError,
  type PlainObject,
  type PublicReadScope,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { Types } from 'mongoose';
import type {
  DatabaseScope,
  RecordDocument,
  ReferenceDocument,
  UniqueKeyDocument,
} from '@/types/database.types';
import type { DeletedRecordEntry } from '@/types/deletedItem.types';
import {
  deleteRecords,
  deleteRecordVariant,
  getRecord,
  importRecords,
  insertRecords,
  listRecords,
  type RecordOperationContext,
  runBatch,
  runTableVariantAction,
  updateRecord,
  upsertRecordVariant,
} from './databaseRecord.service';
import { restoreDeletedRecords } from './databaseRecordRestore.service';
import { reserveStorage } from './databaseStorage.service';
import { getTestTableContext } from './databaseTestFixtures';
import type {
  OutgoingReference,
  RecordStore,
  ReferenceEntry,
  UniqueKeyEntry,
  UniqueKeyValue,
} from './recordStore';
import { createTableContext } from './tableContext';

vi.mock('./databaseStorage.service', () => ({
  reserveStorage: vi.fn(async () => undefined),
  adjustTableCounters: vi.fn(async () => undefined),
}));

/** In-memory data plane with the behavior of `recordStore.ts`. */
const createMemoryStore = (scope: DatabaseScope) => {
  const records: RecordDocument[] = [];
  const references: ReferenceDocument[] = [];
  const uniqueKeys: UniqueKeyDocument[] = [];
  const isSameId = (left: Types.ObjectId, right: Types.ObjectId) =>
    left.toHexString() === right.toHexString();
  const isBase = (record: RecordDocument, table: string) =>
    record.table === table && record.variantOf === null;

  const store = {
    scope,
    session: undefined,
    findRecord: async (table: string, recordId: Types.ObjectId) =>
      records.find(
        (record) => isBase(record, table) && isSameId(record._id, recordId)
      ) ?? null,
    findRecords: async (table: string, recordIds: Types.ObjectId[]) =>
      records.filter(
        (record) =>
          isBase(record, table) &&
          recordIds.some((recordId) => isSameId(record._id, recordId))
      ),
    findExistingIds: async (table: string, recordIds: Types.ObjectId[]) =>
      new Set(
        records
          .filter(
            (record) =>
              isBase(record, table) &&
              recordIds.some((recordId) => isSameId(record._id, recordId))
          )
          .map((record) => record._id.toHexString())
      ),
    insertRecords: async (inserted: RecordDocument[]) => {
      records.push(...inserted);
    },
    replaceRecordFields: async (
      table: string,
      recordId: Types.ObjectId,
      expectedUpdatedAt: Date,
      fields: Partial<RecordDocument>
    ) => {
      const index = records.findIndex(
        (record) =>
          record.table === table &&
          isSameId(record._id, recordId) &&
          record.updatedAt.getTime() === expectedUpdatedAt.getTime()
      );

      if (index === -1) return false;
      records[index] = { ...(records[index] as RecordDocument), ...fields };
      return true;
    },
    deleteRecords: async (table: string, recordIds: Types.ObjectId[]) => {
      const removed = records.filter(
        (record) =>
          record.table === table &&
          recordIds.some(
            (recordId) =>
              isSameId(record._id, recordId) ||
              (record.variantOf !== null &&
                isSameId(record.variantOf, recordId))
          )
      );

      for (const record of removed) records.splice(records.indexOf(record), 1);
      return removed;
    },
    findVariants: async (
      table: string,
      baseIds: Types.ObjectId[],
      variantKeys?: string[]
    ) =>
      records.filter(
        (record) =>
          record.table === table &&
          record.variantOf !== null &&
          baseIds.some((baseId) =>
            isSameId(baseId, record.variantOf as Types.ObjectId)
          ) &&
          (!variantKeys || variantKeys.includes(record.variantKey ?? ''))
      ),
    insertVariant: async (variant: RecordDocument) => {
      records.push(variant);
    },
    findIncomingReferences: async (toTable: string, toIds: Types.ObjectId[]) =>
      references.filter(
        (reference) =>
          reference.toTable === toTable &&
          toIds.some((toId) => isSameId(reference.toId, toId))
      ),
    insertOutgoingReferences: async (
      fromTable: string,
      entries: ReferenceEntry[]
    ) => {
      references.push(
        ...entries.map((entry) => ({
          ...entry,
          projectId: scope.projectId,
          environmentId: scope.environmentId,
          fromTable,
        }))
      );
    },
    replaceOutgoingReferences: async (
      fromTable: string,
      fromId: Types.ObjectId,
      held: OutgoingReference[]
    ) => {
      await store.deleteOutgoingReferences(fromTable, [fromId]);
      await store.insertOutgoingReferences(
        fromTable,
        held.map((reference) => ({ ...reference, fromId }))
      );
    },
    deleteOutgoingReferences: async (
      fromTable: string,
      fromIds: Types.ObjectId[]
    ) => {
      for (const reference of references.filter(
        (candidate) =>
          candidate.fromTable === fromTable &&
          fromIds.some((fromId) => isSameId(candidate.fromId, fromId))
      )) {
        references.splice(references.indexOf(reference), 1);
      }
    },
    insertUniqueKeys: async (table: string, entries: UniqueKeyEntry[]) => {
      const previousCount = uniqueKeys.length;

      for (const entry of entries) {
        const isHeld = uniqueKeys.some(
          (existing) =>
            existing.table === table &&
            existing.field === entry.field &&
            existing.locale === entry.locale &&
            existing.value === entry.value
        );

        if (isHeld) {
          uniqueKeys.length = previousCount;
          throw Object.assign(new Error('E11000'), { code: 11000 });
        }

        uniqueKeys.push({
          ...entry,
          projectId: scope.projectId,
          environmentId: scope.environmentId,
          table,
        });
      }
    },
    deleteUniqueKeyEntries: async (
      table: string,
      entries: UniqueKeyEntry[]
    ) => {
      for (const entry of entries) {
        const index = uniqueKeys.findIndex(
          (existing) =>
            existing.table === table &&
            isSameId(existing.recordId, entry.recordId) &&
            existing.field === entry.field &&
            existing.locale === entry.locale &&
            existing.value === entry.value
        );

        if (index !== -1) uniqueKeys.splice(index, 1);
      }
    },
    replaceUniqueKeys: async (
      table: string,
      recordId: Types.ObjectId,
      keys: UniqueKeyValue[]
    ) => {
      const previousKeys = uniqueKeys.filter(
        (candidate) =>
          candidate.table === table && isSameId(candidate.recordId, recordId)
      );

      await store.deleteUniqueKeys(table, [recordId]);
      try {
        await store.insertUniqueKeys(
          table,
          keys.map((key) => ({ ...key, recordId }))
        );
      } catch (error) {
        uniqueKeys.push(...previousKeys);
        throw error;
      }
    },
    findUniqueConflict: async (
      table: string,
      keys: UniqueKeyValue[],
      recordIds: Types.ObjectId[]
    ) =>
      uniqueKeys.find(
        (existing) =>
          existing.table === table &&
          !recordIds.some((recordId) =>
            isSameId(existing.recordId, recordId)
          ) &&
          keys.some(
            (key) =>
              key.field === existing.field && key.value === existing.value
          )
      ) ?? null,
    deleteUniqueKeys: async (table: string, recordIds: Types.ObjectId[]) => {
      for (const existing of uniqueKeys.filter(
        (candidate) =>
          candidate.table === table &&
          recordIds.some((recordId) => isSameId(candidate.recordId, recordId))
      )) {
        uniqueKeys.splice(uniqueKeys.indexOf(existing), 1);
      }
    },
    deleteVariant: async (
      table: string,
      baseId: Types.ObjectId,
      variantKey: string
    ) => {
      const index = records.findIndex(
        (record) =>
          record.table === table &&
          record.variantOf !== null &&
          isSameId(record.variantOf, baseId) &&
          record.variantKey === variantKey
      );

      return index === -1 ? null : records.splice(index, 1)[0];
    },
    findTableVariants: async (table: string, variantKey: string) =>
      records.filter(
        (record) =>
          record.table === table &&
          record.variantOf !== null &&
          record.variantKey === variantKey
      ),
    deleteTableVariants: async (table: string, variantKey: string) => {
      const variants = records.filter(
        (record) =>
          record.table === table &&
          record.variantOf !== null &&
          record.variantKey === variantKey
      );

      for (const variant of variants) {
        records.splice(records.indexOf(variant), 1);
      }

      return {
        deletedCount: variants.length,
        freedBytes: variants.reduce(
          (total, variant) => total + variant.sizeBytes,
          0
        ),
      };
    },
    supportsTransactions: async () => false,
    withTransaction: async <Result>(
      work: (transactionStore: RecordStore) => Promise<Result>
    ) => work(store as unknown as RecordStore),
  };

  /** Behaves as a replica set: a failed transaction leaves no write. */
  const enableTransactions = () => {
    const transactionStore = {
      ...store,
      session: {},
    } as unknown as RecordStore;

    store.supportsTransactions = async () => true;
    store.withTransaction = async (work) => {
      const collections = [records, references, uniqueKeys] as unknown[][];
      const snapshots = collections.map((collection) => [...collection]);

      try {
        return await work(transactionStore);
      } catch (error) {
        collections.forEach((collection, index) => {
          collection.splice(0, collection.length, ...(snapshots[index] ?? []));
        });
        throw error;
      }
    };
  };

  return {
    store: store as unknown as RecordStore,
    records,
    references,
    uniqueKeys,
    enableTransactions,
  };
};

const scope: DatabaseScope = {
  organizationId: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: null,
};

let memory: ReturnType<typeof createMemoryStore>;
let operationContext: RecordOperationContext;

beforeEach(() => {
  memory = createMemoryStore(scope);
  operationContext = {
    store: memory.store,
    getTable: async (name) => getTestTableContext(name),
    actor: { kind: 'user', id: 'user-1' },
    storageLimitBytes: null,
  };
});

/** Inserts one record and returns its id. */
const insertOne = async (table: string, data: PlainObject) => {
  const [id] = await insertRecords(operationContext, table, [data], {});

  return id as string;
};

/** Awaits `work` and returns the `DatabaseError` it raises. */
const catchDatabaseError = async (work: () => Promise<unknown>) => {
  try {
    await work();
  } catch (error) {
    if (isDatabaseError(error)) return error;
    throw error;
  }
  throw new Error('Expected a DatabaseError.');
};

describe('record writes', () => {
  it('checks references and stores them', async () => {
    const authorId = await insertOne('author', { name: 'Ada' });
    const postId = await insertOne('post', {
      title: 'Hello',
      slug: 'hello',
      authorId,
    });

    expect(memory.references).toEqual([
      expect.objectContaining({
        fromTable: 'post',
        field: 'authorId',
        toTable: 'author',
      }),
    ]);
    expect(
      memory.records.find((record) => record._id.toHexString() === postId)
        ?.createdBy
    ).toEqual({
      kind: 'user',
      id: 'user-1',
    });

    const error = await catchDatabaseError(() =>
      insertOne('post', {
        title: 'Other',
        slug: 'other',
        authorId: new Types.ObjectId().toHexString(),
      })
    );

    expect(error.code).toBe('REFERENCE_NOT_FOUND');
    expect(error.details.field).toBe('authorId');
  });

  it('inserts a batch with one write per collection', async () => {
    const authorId = await insertOne('author', { name: 'Ada' });
    const insertStoredRecords = vi.spyOn(memory.store, 'insertRecords');
    const insertUniqueKeys = vi.spyOn(memory.store, 'insertUniqueKeys');
    const insertReferences = vi.spyOn(memory.store, 'insertOutgoingReferences');
    const ids = await insertRecords(
      operationContext,
      'post',
      ['a', 'b', 'c'].map((slug) => ({ title: slug, slug, authorId })),
      {}
    );

    expect(insertStoredRecords).toHaveBeenCalledTimes(1);
    expect(insertUniqueKeys).toHaveBeenCalledTimes(1);
    expect(insertReferences).toHaveBeenCalledTimes(1);
    expect(
      memory.records
        .filter((record) => record.table === 'post')
        .map((record) => [record._id.toHexString(), record.data.slug])
    ).toEqual([
      [ids[0], 'a'],
      [ids[1], 'b'],
      [ids[2], 'c'],
    ]);
    expect(
      memory.references.map((reference) => reference.fromId.toHexString())
    ).toEqual(ids);
  });

  it('refuses a unique value repeated in a batch', async () => {
    const error = await catchDatabaseError(() =>
      insertRecords(
        operationContext,
        'post',
        [
          { title: 'A', slug: 'same' },
          { title: 'B', slug: 'same' },
        ],
        {}
      )
    );

    expect(error.code).toBe('UNIQUE_CONSTRAINT_FAILED');
    expect(error.details.field).toBe('slug');
    expect(memory.records).toHaveLength(0);
  });

  it('counts an imported record once when its transaction runs again', async () => {
    const { withTransaction } = memory.store;

    // The driver runs the callback again after a transient error
    memory.store.withTransaction = async (work) => {
      await withTransaction(work);
      memory.records.length = 0;

      return withTransaction(work);
    };

    const { report } = await importRecords(operationContext, 'tag', 'upsert', [
      { label: 'News' },
    ]);

    expect(report).toEqual({ inserted: 1, replaced: 0, skipped: 0, failed: 0 });
  });

  /** Entries covering every outcome of an import, in this order. */
  const createImportEntries = (authorId: string): PlainObject[] => {
    const ids = Array.from({ length: 6 }, () =>
      new Types.ObjectId().toHexString()
    );
    const missingId = new Types.ObjectId().toHexString();

    return [
      { _id: ids[0], title: 'A', slug: 'a', authorId },
      { _id: ids[1], title: 'B', slug: 'b', authorId },
      // Unique value held by an earlier entry
      { _id: ids[2], title: 'C', slug: 'a' },
      { _id: ids[3] },
      // Same id again: replaces the first entry, and frees its value
      { _id: ids[0], slug: 'a2' },
      { _id: ids[4], title: 'E', slug: 'a' },
      { _id: ids[5], title: 'F', slug: 'f', authorId: missingId },
      { title: 'A title longer than twenty characters', slug: 'g' },
      { _id: 'not-an-id', title: 'H', slug: 'h' },
    ];
  };

  it('reports an import by batches as one by one', async () => {
    const authorId = await insertOne('author', { name: 'Ada' });
    const entries = createImportEntries(authorId);
    const runImport = async () => {
      const result = await importRecords(
        operationContext,
        'post',
        'upsert',
        entries
      );

      return {
        result,
        slugs: memory.records.flatMap((record) => record.data.slug ?? []),
        uniqueKeyCount: memory.uniqueKeys.length,
        referenceCount: memory.references.length,
      };
    };
    const oneByOne = await runImport();

    memory.records.splice(1);
    memory.references.length = 0;
    memory.uniqueKeys.length = 0;
    memory.enableTransactions();

    const byBatches = await runImport();

    expect(byBatches).toEqual(oneByOne);
    expect(byBatches.result.report).toEqual({
      inserted: 4,
      replaced: 1,
      skipped: 1,
      failed: 3,
    });
    expect(
      byBatches.result.failures.map((failure) => failure.recordId)
    ).toEqual([entries[2]?._id, entries[6]?._id, undefined] as string[]);
    expect(byBatches.slugs).toEqual(['a2', 'b', 'a', 'h']);
  });

  it('imports new entries in one transaction', async () => {
    memory.enableTransactions();

    const withTransaction = vi.spyOn(memory.store, 'withTransaction');
    const { report } = await importRecords(
      operationContext,
      'tag',
      'upsert',
      Array.from({ length: 100 }, (_, index) => ({ label: `tag-${index}` }))
    );

    expect(report.inserted).toBe(100);
    expect(withTransaction).toHaveBeenCalledTimes(1);
  });

  it('frees the unique value of an insertion refused by the storage limit', async () => {
    vi.mocked(reserveStorage).mockRejectedValueOnce(new Error('LIMIT'));

    await expect(insertOne('post', { title: 'A', slug: 'a' })).rejects.toThrow(
      'LIMIT'
    );
    expect(memory.uniqueKeys).toHaveLength(0);
    await insertOne('post', { title: 'A', slug: 'a' });
  });

  it('keeps the unique value of a record whose update is refused', async () => {
    const postId = await insertOne('post', { title: 'A', slug: 'a' });

    vi.mocked(reserveStorage).mockRejectedValueOnce(new Error('LIMIT'));

    await expect(
      updateRecord(operationContext, 'post', postId, { slug: 'b' }, {})
    ).rejects.toThrow('LIMIT');
    expect(memory.uniqueKeys.map((key) => key.value)).toEqual(['["a"]']);
  });

  it('refuses a duplicate unique value', async () => {
    await insertOne('post', { title: 'A', slug: 'same' });

    const error = await catchDatabaseError(() =>
      insertOne('post', { title: 'B', slug: 'same' })
    );

    expect(error.code).toBe('UNIQUE_CONSTRAINT_FAILED');
    expect(error.details.field).toBe('slug');
  });

  it('refuses an update based on an outdated version', async () => {
    const postId = await insertOne('post', { title: 'A', slug: 'a' });

    const error = await catchDatabaseError(() =>
      updateRecord(
        operationContext,
        'post',
        postId,
        { slug: 'b' },
        { expectedUpdatedAt: '2020-01-01T00:00:00.000Z' }
      )
    );

    expect(error.code).toBe('RECORD_MODIFIED');

    const updated = await updateRecord(
      operationContext,
      'post',
      postId,
      {
        slug: 'b',
      },
      {}
    );

    expect(updated.data.slug).toBe('b');
  });
});

describe('undoing a deletion', () => {
  /** Deletes a record and returns what is needed to restore it. */
  const deleteOne = async (table: string, recordId: string) => {
    let deletedEntries: DeletedRecordEntry[] = [];

    await deleteRecords(
      operationContext,
      table,
      [recordId],
      async (entries) => {
        deletedEntries = copyEntries(entries);
      }
    );

    return deletedEntries;
  };

  const copyEntries = (entries: DeletedRecordEntry[]) =>
    entries.map((entry) => ({ ...entry, record: { ...entry.record } }));

  /** Content of the store, whatever the order. */
  const readStore = () => ({
    records: memory.records
      .map(({ _id, table, data }) => `${table}:${_id}:${JSON.stringify(data)}`)
      .sort(),
    references: memory.references
      .map(({ fromId, field, toId }) => `${fromId}:${field}:${toId}`)
      .sort(),
    uniqueKeys: memory.uniqueKeys
      .map(({ recordId, field, value }) => `${recordId}:${field}:${value}`)
      .sort(),
  });

  it('restores the record, its cascades, references and unique values', async () => {
    const tagId = await insertOne('tag', { label: 'news' });
    const postId = await insertOne('post', {
      title: 'A',
      slug: 'a',
      tagIds: [tagId],
    });

    await insertOne('comment', { body: 'Nice', postId });

    const initialStore = readStore();
    const entries = await deleteOne('post', postId);

    expect(memory.records).toHaveLength(1);

    await restoreDeletedRecords(operationContext, entries);

    expect(readStore()).toEqual(initialStore);
  });

  it('gives its reference back to a record left unchanged', async () => {
    const tagId = await insertOne('tag', { label: 'news' });

    await insertOne('post', { title: 'A', slug: 'a', tagIds: [tagId] });

    const initialStore = readStore();
    const entries = await deleteOne('tag', tagId);

    expect(readStore()).not.toEqual(initialStore);

    await restoreDeletedRecords(operationContext, entries);

    expect(readStore()).toEqual(initialStore);
  });

  it('keeps the later changes of a record that lost its reference', async () => {
    const tagId = await insertOne('tag', { label: 'news' });
    const postId = await insertOne('post', {
      title: 'A',
      slug: 'a',
      tagIds: [tagId],
    });
    const entries = await deleteOne('tag', tagId);

    await new Promise((resolve) => setTimeout(resolve, 2));
    await updateRecord(operationContext, 'post', postId, { slug: 'b' }, {});
    await restoreDeletedRecords(operationContext, entries);

    const post = memory.records.find((record) => record.table === 'post');

    expect(post?.data).toMatchObject({ slug: 'b', tagIds: [] });
  });

  it('restores nothing when a unique value was taken', async () => {
    const postId = await insertOne('post', { title: 'A', slug: 'a' });
    const entries = await deleteOne('post', postId);

    await insertOne('post', { title: 'B', slug: 'a' });

    const storeBefore = readStore();
    const error = await catchDatabaseError(() =>
      restoreDeletedRecords(operationContext, entries)
    );

    expect(error.code).toBe('UNIQUE_CONSTRAINT_FAILED');
    expect(readStore()).toEqual(storeBefore);
  });

  it('refuses records of an older schema', async () => {
    const tagId = await insertOne('tag', { label: 'news' });
    const entries = (await deleteOne('tag', tagId)).map((entry) => ({
      ...entry,
      tableVersion: 0,
    }));

    await expect(
      restoreDeletedRecords(operationContext, entries)
    ).rejects.toMatchObject({ errorKey: 'DELETED_ITEM_CONFLICT' });
    expect(memory.records).toHaveLength(0);
  });

  it('restores a variant once', async () => {
    const postId = await insertOne('post', { title: 'A', slug: 'a' });

    await upsertRecordVariant(
      operationContext,
      'post',
      postId,
      'b',
      'b',
      { title: 'B' },
      {}
    );

    let entries: DeletedRecordEntry[] = [];

    await deleteRecordVariant(
      operationContext,
      'post',
      postId,
      'b',
      async (deletedEntries) => {
        entries = deletedEntries;
      }
    );
    expect(memory.records).toHaveLength(1);

    await restoreDeletedRecords(operationContext, entries);
    expect(memory.records).toHaveLength(2);

    await expect(
      restoreDeletedRecords(operationContext, entries)
    ).rejects.toMatchObject({ errorKey: 'DELETED_ITEM_CONFLICT' });
  });
});

describe('onDelete', () => {
  it('refuses to delete a record still referenced with restrict', async () => {
    const authorId = await insertOne('author', { name: 'Ada' });

    await insertOne('post', { title: 'A', slug: 'a', authorId });

    const error = await catchDatabaseError(() =>
      deleteRecords(operationContext, 'author', [authorId])
    );

    expect(error.code).toBe('REFERENCE_CONSTRAINT_FAILED');
    expect(memory.records).toHaveLength(2);
  });

  it('cascades to referencing records and unlinks the others', async () => {
    const tagId = await insertOne('tag', { label: 'news' });
    const postId = await insertOne('post', {
      title: 'A',
      slug: 'a',
      tagIds: [tagId],
    });

    await insertOne('comment', { body: 'Nice', postId });

    expect(await deleteRecords(operationContext, 'post', [postId])).toBe(1);
    expect(memory.records.map((record) => record.table)).toEqual(['tag']);
    expect(memory.references).toEqual([]);

    const otherPostId = await insertOne('post', {
      title: 'B',
      slug: 'b',
      tagIds: [tagId],
    });

    await deleteRecords(operationContext, 'tag', [tagId]);

    const otherPost = memory.records.find(
      (record) => record._id.toHexString() === otherPostId
    );

    expect(otherPost?.data.tagIds).toEqual([]);
  });

  it('removes an unlinked reference that refuses null', async () => {
    operationContext.getTable = async (name) => {
      const context = getTestTableContext(name);

      return name === 'post'
        ? createTableContext(
            {
              ...context.document,
              jsonSchema: {
                ...context.document.jsonSchema,
                properties: {
                  ...context.document.jsonSchema.properties,
                  authorId: {
                    type: 'string',
                    intlayer: { ref: 'author', onDelete: 'unlink' },
                  },
                },
              },
            },
            context.locales
          )
        : context;
    };

    const authorId = await insertOne('author', { name: 'Ada' });
    const postId = await insertOne('post', { title: 'A', slug: 'a', authorId });

    // Invalid for the current schema: an unlink does not check the record
    const post = memory.records.find((record) => record.table === 'post');
    if (post) Object.assign(post, { schemaValid: false });

    await deleteRecords(operationContext, 'author', [authorId]);

    const unlinkedPost = memory.records[0];

    expect(unlinkedPost?.data).not.toHaveProperty('authorId');
    expect(unlinkedPost?.schemaValid).toBe(false);

    const updated = await updateRecord(
      operationContext,
      'post',
      postId,
      { slug: 'b' },
      {}
    );

    expect(updated.data.slug).toBe('b');
  });
});

describe('batch and variants', () => {
  it('resolves the id of an earlier insertion', async () => {
    const { results } = await runBatch(operationContext, [
      {
        type: 'insert',
        table: 'author',
        operationId: 'ada',
        data: { name: 'Ada' },
      },
      {
        type: 'insert',
        table: 'post',
        operationId: 'post',
        data: { title: 'A', slug: 'a', authorId: 'intlayer:insert:ada' },
      },
    ]);
    const authorId = results[0]?.id;

    expect(
      memory.records.find((record) => record.table === 'post')?.data.authorId
    ).toBe(authorId);
  });

  it('refuses a variant overriding a unique field', async () => {
    const postId = await insertOne('post', { title: 'A', slug: 'a' });

    const error = await catchDatabaseError(() =>
      upsertRecordVariant(
        operationContext,
        'post',
        postId,
        'short',
        'short',
        {
          slug: 'b',
        },
        {}
      )
    );

    expect(error.code).toBe('INVALID_ARGUMENTS');

    const { variant } = await upsertRecordVariant(
      operationContext,
      'post',
      postId,
      'short',
      'short',
      { title: 'Short' },
      {}
    );

    expect(variant.data).toEqual({ title: { en: 'Short' } });
    expect(variant.variantOf?.toHexString()).toBe(postId);
  });

  it('serves the variant of an id written in upper case', async () => {
    const postId = await insertOne('post', { title: 'A', slug: 'a' });

    await upsertRecordVariant(
      operationContext,
      'post',
      postId,
      'short',
      'short',
      { title: 'Short' },
      {}
    );

    const record = await getRecord(
      operationContext,
      'post',
      postId.toUpperCase(),
      { locale: 'en' as Locale, variant: 'short' }
    );

    expect(record.data.title).toBe('Short');
  });
});

describe('listRecords', () => {
  it('filters and sorts separate translations without projecting the other locales away', async () => {
    const title = { en: 'Hello', fr: 'Bonjour' };
    await insertOne('post', { title, slug: 'hello' });
    const queryRecords = vi.fn(async () => memory.records);
    memory.store.queryRecords = queryRecords;
    memory.store.countVariantsByRecord = async () => new Map();
    const result = await listRecords(operationContext, 'post', {
      filterLocale: 'fr',
      sortLocale: 'en',
      where: { title: { contains: 'Bon' } },
      orderBy: { title: 'asc' },
      withTranslationStatus: true,
    });
    expect(queryRecords).toHaveBeenCalledWith(
      'post',
      expect.objectContaining({
        filter: {
          $and: [{ 'data.title.fr': { $regex: 'Bon', $options: 'i' } }],
        },
        sort: expect.objectContaining({ 'data.title.en': 1 }),
      })
    );
    expect(result.records[0]?.data.title).toEqual(title);
  });

  it('refuses a limit that is not an integer', async () => {
    const error = await catchDatabaseError(() =>
      listRecords(operationContext, 'post', { limit: 1.5 })
    );

    expect(error.code).toBe('INVALID_ARGUMENTS');
  });
});

/** Whether a stored record matches the MongoDB filter of the services. */
const matchesFilter = (record: RecordDocument, filter: PlainObject): boolean =>
  Object.entries(filter).every(([key, condition]) => {
    if (key === '$and') {
      return (condition as PlainObject[]).every((nested) =>
        matchesFilter(record, nested)
      );
    }
    if (key === '$or') {
      return (condition as PlainObject[]).some((nested) =>
        matchesFilter(record, nested)
      );
    }

    const value = key
      .split('.')
      .reduce<unknown>(
        (current, segment) => (current as PlainObject | undefined)?.[segment],
        record
      );
    const isSame = (candidate: unknown, expected: unknown) =>
      String(candidate) === String(expected);
    const matchesOne = (expected: unknown) =>
      Array.isArray(value)
        ? value.some((item) => isSame(item, expected))
        : isSame(value, expected);
    const operand = condition as { $in?: unknown[] } | unknown;

    return typeof operand === 'object' &&
      operand !== null &&
      '$in' in (operand as PlainObject)
      ? ((operand as { $in: unknown[] }).$in ?? []).some(matchesOne)
      : matchesOne(condition);
  });

describe('include', () => {
  beforeEach(() => {
    const isBase = (record: RecordDocument, table: string) =>
      record.table === table && record.variantOf === null;

    memory.store.queryRecords = (async (
      table: string,
      query: { filter: PlainObject; limit: number }
    ) =>
      memory.records
        .filter(
          (record) =>
            isBase(record, table) && matchesFilter(record, query.filter)
        )
        .slice(0, query.limit)) as RecordStore['queryRecords'];
    memory.store.countRecordsByReference = async (table, path, ids, filter) =>
      new Map(
        ids.map((id) => [
          id,
          memory.records.filter(
            (record) =>
              isBase(record, table) &&
              record.data[path] === id &&
              matchesFilter(record, filter as PlainObject)
          ).length,
        ])
      );
    memory.store.countVariantsByRecord = async () => new Map();
  });

  it('loads direct relations, one and many, in the requested locale', async () => {
    const authorId = await insertOne('author', { name: 'Ada' });
    const tagId = await insertOne('tag', { label: 'news' });
    const postId = await insertOne('post', {
      title: 'Hello',
      slug: 'hello',
      authorId,
      tagIds: [tagId],
    });

    const record = await getRecord(operationContext, 'post', postId, {
      locale: 'en' as Locale,
      include: { author: true, tags: { select: ['label'] } },
    });

    expect(record.included?.author).toEqual({
      kind: 'one',
      record: expect.objectContaining({ data: { name: 'Ada' } }),
    });
    expect(record.included?.tags).toEqual({
      kind: 'many',
      records: [expect.objectContaining({ data: { label: 'news' } })],
    });
  });

  it('pages inverse relations on get and counts them on list', async () => {
    const postId = await insertOne('post', { title: 'Hello', slug: 'hello' });
    await insertOne('comment', { body: 'First', postId });
    await insertOne('comment', { body: 'Second', postId });

    const record = await getRecord(operationContext, 'post', postId, {
      include: { comments: { limit: 1 } },
    });
    const page = await listRecords(operationContext, 'post', {
      include: { comments: true },
    });

    expect(record.included?.comments).toMatchObject({
      kind: 'page',
      records: [expect.objectContaining({ table: 'comment' })],
    });
    expect(page.records[0]?.included?.comments).toEqual({
      kind: 'count',
      count: 2,
    });
  });

  it('refuses an unknown relation and checks the access of included tables', async () => {
    const postId = await insertOne('post', { title: 'Hello', slug: 'hello' });

    const unknownRelation = await catchDatabaseError(() =>
      getRecord(operationContext, 'post', postId, { include: { editor: true } })
    );
    const resolveTableAccess = vi.fn(() => {
      throw new Error('PERMISSION_DENIED');
    });

    expect(unknownRelation.code).toBe('INVALID_ARGUMENTS');
    await expect(
      getRecord(operationContext, 'post', postId, {
        include: { author: true },
        resolveTableAccess,
      })
    ).rejects.toThrow('PERMISSION_DENIED');
    expect(resolveTableAccess).toHaveBeenCalledWith('author');
  });

  it('refuses a relation naming a field hidden from the public token', async () => {
    const postId = await insertOne('post', { title: 'Hello', slug: 'hello' });

    await insertOne('comment', { body: 'secret', postId });

    /** Reads the post as a visitor who reads no field of the other tables. */
    const getAsVisitor = (include: PlainObject) => () =>
      getRecord(operationContext, 'post', postId, {
        include,
        resolveTableAccess: () => {
          const readScope: PublicReadScope = {
            filter: null,
            queryableFields: new Set(['_id']),
            isOwnRecord: () => false,
            publicFields: [],
          };

          return {
            accessFilter: null,
            shapeRecord: (record) => record,
            assertReadable: (references) =>
              assertPublicReadReferences(readScope, references),
          };
        },
      });
    const hiddenReads: PlainObject[] = [
      { comments: { where: { body: 'secret' }, count: true } },
      { comments: { orderBy: { body: 'asc' } } },
      { comments: { select: ['body'] } },
      { author: { select: ['name'] } },
    ];

    for (const include of hiddenReads) {
      expect((await catchDatabaseError(getAsVisitor(include))).code).toBe(
        'INVALID_ARGUMENTS'
      );
    }

    expect(
      (await getAsVisitor({ comments: { count: true } })()).included?.comments
    ).toEqual({ kind: 'count', count: 1 });
  });
});

describe('runTableVariantAction', () => {
  it('deletes the variants of a table at once', async () => {
    for (const slug of ['a', 'b']) {
      const postId = await insertOne('post', { title: slug, slug });

      for (const variant of ['promo', 'other']) {
        await upsertRecordVariant(
          operationContext,
          'post',
          postId,
          variant,
          variant,
          { title: 'Variant' },
          {}
        );
      }
    }

    expect(
      await runTableVariantAction(operationContext, 'post', 'promo', 'delete')
    ).toEqual({ processed: 2, total: 2, failures: [] });
    expect(memory.records.flatMap((record) => record.variantKey ?? [])).toEqual(
      ['other', 'other']
    );
  });

  it('promotes a variant, and keeps it when asked', async () => {
    const postId = await insertOne('post', { title: 'Base', slug: 'a' });

    await upsertRecordVariant(
      operationContext,
      'post',
      postId,
      'promo',
      'promo',
      { title: 'Variant' },
      {}
    );

    const readState = () => ({
      title: memory.records.find((record) => record.variantOf === null)?.data
        .title,
      variants: memory.records.flatMap((record) => record.variantKey ?? []),
    });

    expect(
      await runTableVariantAction(
        operationContext,
        'post',
        'promo',
        'promote',
        { keepVariant: true }
      )
    ).toEqual({ processed: 1, total: 1, failures: [] });
    expect(readState()).toEqual({
      title: { en: 'Variant' },
      variants: ['promo'],
    });

    await runTableVariantAction(operationContext, 'post', 'promo', 'promote');

    expect(readState()).toEqual({ title: { en: 'Variant' }, variants: [] });
  });
});
