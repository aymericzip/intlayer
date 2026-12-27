import type {
  DatabaseRecordAPI,
  IncomingReferenceGroupAPI,
} from '@intlayer/backend-contract/database';
import {
  assertVariantAllowed,
  BATCH_INSERT_REFERENCE_PREFIX,
  DATABASE_LIMITS,
  DatabaseError,
  findProtectedVariantFields,
  getVariantKey,
  getVariantKeyChain,
  isPlainObject,
  omitKey,
  type FilterNode,
  parseFilter,
  parseOrderBy,
  type PlainObject,
  pickVariantKey,
  type RecordVariantChain,
  type RecordVariantValue,
  type WhereInput,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import { mongo, Types } from 'mongoose';
import type { DatabaseActor, RecordDocument } from '@/types/database.types';
import type {
  DeletedRecordEntry,
  UnlinkedRecord,
} from '@/types/deletedItem.types';
import { adjustTableCounters, reserveStorage } from './databaseStorage.service';
import { clearTableRecords } from './databaseTable.service';
import {
  encodeCursor,
  filterToMongo,
  getCursorCondition,
  getSortCollation,
  type RecordFilter,
  toMongoSort,
  toMongoSortKeys,
  toRecordObjectId,
} from './filterToMongo';
import {
  getHeldReferences,
  getUniqueKeys,
  type HeldReference,
  type PreparedRecordData,
  prepareRecordData,
  prepareVariantData,
  promoteVariantData,
} from './recordData';
import {
  type IncludedTableAccess,
  loadIncludedRelations,
} from './recordInclude';
import { type RecordReadOptions, toRecordAPI } from './recordRead';
import {
  isDuplicateKeyError,
  type OutgoingReference,
  type RecordStore,
  type UniqueKeyValue,
} from './recordStore';
import type { TableContext } from './tableContext';

/** What every record operation needs: storage, tables, author and quota. */
export type RecordOperationContext = {
  store: RecordStore;
  /** Loads a table of the scope. @throws DatabaseError `TABLE_NOT_FOUND`. */
  getTable: (name: string) => Promise<TableContext>;
  actor: DatabaseActor;
  /** Storage limit of the organization, `null` when unlimited. */
  storageLimitBytes: number | null;
};

/** Same context, joined to the transaction of `store`. */
export const withStore = (
  context: RecordOperationContext,
  store: RecordStore
): RecordOperationContext => ({ ...context, store });

/** Converts a record id, or answers `RECORD_NOT_FOUND`. */
export const parseRecordId = (
  table: string,
  recordId: string
): Types.ObjectId => {
  const objectId = toRecordObjectId(recordId);

  if (!objectId) {
    throw new DatabaseError(
      'RECORD_NOT_FOUND',
      { table, id: recordId },
      `Record "${recordId}" not found in "${table}".`
    );
  }

  return objectId;
};

/** Raises `RECORD_NOT_FOUND`. */
const recordNotFound = (table: string, recordId: string): never => {
  throw new DatabaseError(
    'RECORD_NOT_FOUND',
    { table, id: recordId },
    `Record "${recordId}" not found in "${table}".`
  );
};

/** Refuses writes on a table that is not active. */
export const assertWritable = (context: TableContext): void => {
  const { status, name } = context.document;

  if (status === 'migrating') {
    throw new DatabaseError(
      'TABLE_MIGRATING',
      { table: name },
      `Table "${name}" is being migrated: retry later.`
    );
  }
  if (status === 'archived') {
    throw new DatabaseError(
      'TABLE_NOT_FOUND',
      { table: name, reason: 'archived' },
      `Table "${name}" was removed from the configuration.`
    );
  }
};

/** BSON size of a document, checked against the record limit (spec §6.5). */
export const measureRecord = (
  table: string,
  record: Omit<RecordDocument, 'sizeBytes'>
): number => {
  const sizeBytes = mongo.BSON.calculateObjectSize({ ...record, sizeBytes: 0 });

  if (sizeBytes > DATABASE_LIMITS.maxRecordBytesShared) {
    throw new DatabaseError(
      'QUOTA_EXCEEDED',
      { table, sizeBytes, limitBytes: DATABASE_LIMITS.maxRecordBytesShared },
      `A record holds at most ${DATABASE_LIMITS.maxRecordBytesShared} bytes, every locale included.`
    );
  }

  return sizeBytes;
};

/** Checks that the referenced records exist (spec §4.6). */
export const assertReferencesExist = async (
  store: RecordStore,
  table: string,
  references: HeldReference[]
): Promise<void> => {
  const idsByTable = new Map<string, HeldReference[]>();

  for (const reference of references) {
    idsByTable.set(reference.toTable, [
      ...(idsByTable.get(reference.toTable) ?? []),
      reference,
    ]);
  }

  for (const [targetTable, targetReferences] of idsByTable) {
    const objectIds = targetReferences.flatMap((reference) => {
      const objectId = toRecordObjectId(reference.toId);

      return objectId ? [objectId] : [];
    });
    const existingIds = await store.findExistingIds(targetTable, objectIds);
    const missing = targetReferences.find(
      (reference) => !existingIds.has(reference.toId)
    );

    if (missing) {
      throw new DatabaseError(
        'REFERENCE_NOT_FOUND',
        {
          table,
          field: missing.field,
          id: missing.toId,
          referencedTable: targetTable,
        },
        `"${missing.field}" references "${missing.toId}", which is not a record of "${targetTable}".`
      );
    }
  }
};

/** Stored form of the references of a record. */
export const toReferenceEntries = (
  references: HeldReference[]
): OutgoingReference[] =>
  references.flatMap((reference) => {
    const toId = toRecordObjectId(reference.toId);

    return toId
      ? [
          {
            field: reference.field,
            toTable: reference.toTable,
            toId,
            onDelete: reference.onDelete,
          },
        ]
      : [];
  });

/**
 * Runs a write of `unique` values, and answers `UNIQUE_CONSTRAINT_FAILED`
 * when another record holds one of them.
 */
export const withUniqueConflict = async (
  store: RecordStore,
  context: TableContext,
  recordIds: Types.ObjectId[],
  keys: UniqueKeyValue[],
  write: () => Promise<void>
): Promise<void> => {
  try {
    await write();
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;

    const conflict = await store.findUniqueConflict(
      context.definition.name,
      keys,
      recordIds
    );

    throw new DatabaseError(
      'UNIQUE_CONSTRAINT_FAILED',
      {
        table: context.definition.name,
        field: conflict?.field ?? context.uniqueIndexes[0]?.fields.join(','),
        ...(conflict?.locale ? { locale: conflict.locale } : {}),
        ...(conflict ? { conflictingId: conflict.recordId.toHexString() } : {}),
      },
      `Another record already holds this value of "${conflict?.field ?? 'a unique field'}".`
    );
  }
};

/** Options of a write. */
export type RecordWriteOptions = {
  locale?: Locale;
};

/** Record to insert, with its id when the caller sets it. */
type RecordInsertion = { input: PlainObject; recordId?: Types.ObjectId };

/**
 * Inserts records of one table: validation, references, unique values,
 * storage quota and counters, in the transaction of `operationContext.store`.
 * Each collection is written once, whatever the number of records.
 */
const insertManyRecords = async (
  operationContext: RecordOperationContext,
  context: TableContext,
  insertions: RecordInsertion[],
  options: RecordWriteOptions
): Promise<RecordDocument[]> => {
  const { store, actor, storageLimitBytes } = operationContext;
  const table = context.definition.name;
  const now = new Date();

  assertWritable(context);

  const records = insertions.map(({ input, recordId }): RecordDocument => {
    const recordWithoutSize: Omit<RecordDocument, 'sizeBytes'> = {
      _id: recordId ?? new Types.ObjectId(),
      projectId: store.scope.projectId,
      environmentId: store.scope.environmentId,
      table,
      variantOf: null,
      ...prepareRecordData({
        context,
        input,
        mode: 'insert',
        locale: options.locale,
        now,
      }),
      schemaVersion: context.document.version,
      schemaValid: true,
      createdAt: now,
      updatedAt: now,
      createdBy: actor,
      updatedBy: actor,
    };

    return {
      ...recordWithoutSize,
      sizeBytes: measureRecord(table, recordWithoutSize),
    };
  });
  const recordIds = records.map((record) => record._id);
  const heldReferences = records.map((record) =>
    getHeldReferences(context, record.data)
  );
  // A record may reference one inserted before it in the same call
  const earlierIds = new Set<string>();
  const storedReferences = heldReferences.flatMap((references, index) => {
    const checkedReferences = references.filter(
      ({ toTable, toId }) => toTable !== table || !earlierIds.has(toId)
    );

    earlierIds.add(records[index]?._id.toHexString() ?? '');

    return checkedReferences;
  });
  const uniqueKeys = records.flatMap((record) =>
    getUniqueKeys(context, record.data).map((key) => ({
      ...key,
      recordId: record._id,
    }))
  );
  const storageBytes = records.reduce(
    (total, record) => total + record.sizeBytes,
    0
  );

  await assertReferencesExist(store, table, storedReferences);
  await withUniqueConflict(store, context, recordIds, uniqueKeys, () =>
    store.insertUniqueKeys(table, uniqueKeys)
  );

  let reservedBytes = 0;

  try {
    await reserveStorage(
      store.scope.organizationId,
      storageBytes,
      storageLimitBytes,
      store.session
    );
    reservedBytes = storageBytes;
    await store.insertRecords(records);
  } catch (error) {
    if (!store.session) {
      // An id set by the caller may be the one of an older record: only the
      // records and values written by this call are deleted
      const generatedIds = insertions.flatMap(({ recordId }, index) =>
        recordId ? [] : (recordIds[index] ?? [])
      );

      if (generatedIds.length) await store.deleteRecords(table, generatedIds);

      await store.deleteUniqueKeyEntries(table, uniqueKeys);
      await reserveStorage(store.scope.organizationId, -reservedBytes, null);
    }
    if (isDuplicateKeyError(error)) {
      const ids = recordIds.map((recordId) => recordId.toHexString());

      throw new DatabaseError(
        'INVALID_ARGUMENTS',
        { table, id: ids.join(', ') },
        `A record with id "${ids.join('", "')}" already exists.`
      );
    }
    throw error;
  }

  await store.insertOutgoingReferences(
    table,
    records.flatMap((record, index) =>
      toReferenceEntries(heldReferences[index] ?? []).map((reference) => ({
        ...reference,
        fromId: record._id,
      }))
    )
  );
  await adjustTableCounters(
    store.scope,
    table,
    { recordCount: records.length, storageBytes },
    store.session
  );

  return records;
};

/** Inserts one record, in the transaction of `operationContext.store`. */
export const insertOneRecord = async (
  operationContext: RecordOperationContext,
  context: TableContext,
  input: PlainObject,
  options: RecordWriteOptions & { recordId?: Types.ObjectId }
): Promise<RecordDocument> => {
  const [record] = await insertManyRecords(
    operationContext,
    context,
    [{ input, recordId: options.recordId }],
    options
  );

  return record as RecordDocument;
};

/** Options of an update. */
export type RecordUpdateOptions = RecordWriteOptions & {
  expectedUpdatedAt?: string;
};

/**
 * Undoes the `unique` values and the storage of an update that was not
 * written, on a server without transactions. Never throws: the error of the
 * update is the one to answer.
 */
const undoRecordUpdate = async (
  store: RecordStore,
  context: TableContext,
  recordId: Types.ObjectId,
  reservedBytes: number
): Promise<void> => {
  const table = context.definition.name;

  try {
    await reserveStorage(store.scope.organizationId, -reservedBytes, null);

    const current = await store.findRecord(table, recordId);

    await store.replaceUniqueKeys(
      table,
      recordId,
      current ? getUniqueKeys(context, current.data) : []
    );
  } catch (error) {
    logger.error('Database record update not undone', { table, error });
  }
};

/**
 * Writes the new content of a stored record, with its references, unique
 * values and counters. Refused with `RECORD_MODIFIED` when the record changed
 * since `previous` was read.
 *
 * @param keepsSchemaState - Leaves the schema version and validity as they
 * are, for a write that does not check the whole record.
 */
export const updateStoredRecord = async (
  operationContext: RecordOperationContext,
  context: TableContext,
  previous: RecordDocument,
  prepared: PreparedRecordData,
  { keepsSchemaState = false }: { keepsSchemaState?: boolean } = {}
): Promise<RecordDocument> => {
  const { store, actor, storageLimitBytes } = operationContext;
  const table = context.definition.name;
  const now = new Date();
  const changedFields = {
    data: prepared.data,
    translations: prepared.translations,
    ...(keepsSchemaState
      ? {}
      : { schemaVersion: context.document.version, schemaValid: true }),
    updatedAt: now,
    updatedBy: actor,
  };
  const { sizeBytes: previousSizeBytes, ...previousWithoutSize } = previous;
  const sizeBytes = measureRecord(table, {
    ...previousWithoutSize,
    ...changedFields,
  });
  const references = getHeldReferences(context, prepared.data);
  const referencesChanged =
    JSON.stringify(references) !==
    JSON.stringify(getHeldReferences(context, previous.data));

  if (referencesChanged) await assertReferencesExist(store, table, references);

  const uniqueKeys = getUniqueKeys(context, prepared.data);

  await withUniqueConflict(store, context, [previous._id], uniqueKeys, () =>
    store.replaceUniqueKeys(table, previous._id, uniqueKeys)
  );

  let reservedBytes = 0;

  try {
    await reserveStorage(
      store.scope.organizationId,
      sizeBytes - previousSizeBytes,
      storageLimitBytes,
      store.session
    );
    reservedBytes = sizeBytes - previousSizeBytes;

    const isUpdated = await store.replaceRecordFields(
      table,
      previous._id,
      previous.updatedAt,
      { ...changedFields, sizeBytes }
    );

    if (!isUpdated) {
      throw new DatabaseError(
        'RECORD_MODIFIED',
        { table, id: previous._id.toHexString() },
        'The record was modified in the meantime: reload it and retry.'
      );
    }
  } catch (error) {
    if (!store.session) {
      await undoRecordUpdate(store, context, previous._id, reservedBytes);
    }
    throw error;
  }

  if (referencesChanged) {
    await store.replaceOutgoingReferences(
      table,
      previous._id,
      toReferenceEntries(references)
    );
  }
  await adjustTableCounters(
    store.scope,
    table,
    { storageBytes: sizeBytes - previousSizeBytes },
    store.session
  );

  return { ...previous, ...changedFields, sizeBytes };
};

/** Applies a patch to a record already read: the top-level fields given replace theirs. */
const patchStoredRecord = (
  operationContext: RecordOperationContext,
  context: TableContext,
  previous: RecordDocument,
  patch: PlainObject,
  options: RecordWriteOptions
): Promise<RecordDocument> =>
  updateStoredRecord(
    operationContext,
    context,
    previous,
    prepareRecordData({
      context,
      input: patch,
      mode: 'patch',
      previous,
      locale: options.locale,
      now: new Date(),
    })
  );

/**
 * Loads a record and applies a patch to it (spec §9.1). Refused with
 * `RECORD_MODIFIED` when the record changed since `expectedUpdatedAt`.
 */
export const updateOneRecord = async (
  operationContext: RecordOperationContext,
  context: TableContext,
  recordId: string,
  patch: PlainObject,
  options: RecordUpdateOptions
): Promise<RecordDocument> => {
  const table = context.definition.name;

  assertWritable(context);

  const previous = await operationContext.store.findRecord(
    table,
    parseRecordId(table, recordId)
  );

  if (!previous) return recordNotFound(table, recordId);

  if (
    options.expectedUpdatedAt &&
    new Date(options.expectedUpdatedAt).getTime() !==
      previous.updatedAt.getTime()
  ) {
    throw new DatabaseError(
      'RECORD_MODIFIED',
      { table, id: recordId },
      'The record was modified in the meantime: reload it and retry.'
    );
  }

  return patchStoredRecord(operationContext, context, previous, patch, options);
};

/**
 * Removes the references to deleted records from a record that keeps living.
 *
 * @returns The record before the change, `null` when it does not exist.
 */
const unlinkReferences = async (
  operationContext: RecordOperationContext,
  fromTable: string,
  fromId: Types.ObjectId,
  removedIds: Set<string>
): Promise<UnlinkedRecord | null> => {
  const context = await operationContext.getTable(fromTable);
  const record = await operationContext.store.findRecord(fromTable, fromId);

  if (!record) return null;

  let data: PlainObject = { ...record.data };

  for (const field of context.analysis.references) {
    const value = data[field.path];

    if (Array.isArray(value)) {
      data[field.path] = value.filter(
        (entry) => typeof entry !== 'string' || !removedIds.has(entry)
      );
    } else if (typeof value === 'string' && removedIds.has(value)) {
      // An optional field refuses `null`: every later update would fail
      data = field.nullable
        ? { ...data, [field.path]: null }
        : omitKey(data, field.path);
    }
  }

  const { updatedAt } = await updateStoredRecord(
    operationContext,
    context,
    record,
    {
      data,
      translations: record.translations,
      sourceLocale: record.sourceLocale,
    },
    { keepsSchemaState: true }
  );

  return { record, unlinkedAt: updatedAt };
};

/**
 * Receives what a deletion removes, before the records are deleted.
 *
 * @param entries - Deleted records, cascades and variants included, those of
 * the requested table first; then the records that lost a reference.
 * @param transaction - Transaction of the deletion.
 */
export type RecordDeletionListener = (
  entries: DeletedRecordEntry[],
  transaction: mongo.ClientSession | undefined
) => Promise<void>;

/** Reads records about to be deleted, with their variants. */
const readDeletedRecords = async (
  { store, getTable }: RecordOperationContext,
  table: string,
  recordIds: Types.ObjectId[]
): Promise<DeletedRecordEntry[]> => {
  const { document } = await getTable(table);
  const records = [
    ...(await store.findRecords(table, recordIds)),
    ...(await store.findVariants(table, recordIds)),
  ];

  return records.map((record) => ({
    type: 'deleted',
    record,
    tableVersion: document.version,
  }));
};

const createCascadeLimitError = (table: string): DatabaseError =>
  new DatabaseError(
    'QUOTA_EXCEEDED',
    { table, limit: DATABASE_LIMITS.maxDeleteCascade },
    `A delete touches at most ${DATABASE_LIMITS.maxDeleteCascade} records, cascades included.`
  );

/**
 * Deletes records, applying the `onDelete` rule of every record referencing
 * them (spec §4.6): `restrict` refuses, `cascade` deletes, `unlink` clears
 * the reference.
 *
 * @returns The number of records of `table` deleted.
 */
const deleteRecordsWithReferences = async (
  operationContext: RecordOperationContext,
  table: string,
  recordIds: Types.ObjectId[],
  onBeforeDelete?: RecordDeletionListener
): Promise<number> => {
  const { store } = operationContext;
  const existing = await store.findRecords(table, recordIds);

  if (existing.length === 0) return 0;

  /** Records to delete, by table. */
  const deletions = new Map<string, Map<string, Types.ObjectId>>([
    [
      table,
      new Map(existing.map((record) => [record._id.toHexString(), record._id])),
    ],
  ]);
  const unlinks = new Map<string, { table: string; id: Types.ObjectId }>();
  let pending: { table: string; ids: Types.ObjectId[] }[] = [
    { table, ids: existing.map((record) => record._id) },
  ];
  let deletionCount = existing.length;

  const isDeleted = (candidateTable: string, id: Types.ObjectId): boolean =>
    Boolean(deletions.get(candidateTable)?.has(id.toHexString()));

  while (pending.length) {
    /** Cascaded records, by table: their references are read together. */
    const next = new Map<string, Types.ObjectId[]>();

    for (const batch of pending) {
      const incoming = await store.findIncomingReferences(
        batch.table,
        batch.ids
      );

      for (const reference of incoming) {
        if (isDeleted(reference.fromTable, reference.fromId)) continue;

        if (reference.onDelete === 'restrict') {
          throw new DatabaseError(
            'REFERENCE_CONSTRAINT_FAILED',
            {
              table: reference.fromTable,
              field: reference.field,
              id: reference.fromId.toHexString(),
              referencedTable: reference.toTable,
              referencedId: reference.toId.toHexString(),
            },
            `"${reference.fromTable}.${reference.field}" still references this record.`
          );
        }

        if (reference.onDelete === 'cascade') {
          const tableDeletions =
            deletions.get(reference.fromTable) ?? new Map();

          tableDeletions.set(reference.fromId.toHexString(), reference.fromId);
          deletions.set(reference.fromTable, tableDeletions);
          next.set(reference.fromTable, [
            ...(next.get(reference.fromTable) ?? []),
            reference.fromId,
          ]);
          deletionCount += 1;

          if (deletionCount > DATABASE_LIMITS.maxDeleteCascade) {
            throw createCascadeLimitError(table);
          }
          continue;
        }

        unlinks.set(
          `${reference.fromTable}:${reference.fromId.toHexString()}`,
          {
            table: reference.fromTable,
            id: reference.fromId,
          }
        );

        if (deletionCount + unlinks.size > DATABASE_LIMITS.maxDeleteCascade) {
          throw createCascadeLimitError(table);
        }
      }
    }

    pending = [...next].map(([nextTable, ids]) => ({ table: nextTable, ids }));
  }

  const removedIds = new Set(
    [...deletions.values()].flatMap((ids) => [...ids.keys()])
  );

  const unlinkedRecords: UnlinkedRecord[] = [];

  for (const unlink of unlinks.values()) {
    if (isDeleted(unlink.table, unlink.id)) continue;

    const unlinkedRecord = await unlinkReferences(
      operationContext,
      unlink.table,
      unlink.id,
      removedIds
    );

    if (unlinkedRecord) unlinkedRecords.push(unlinkedRecord);
  }

  if (onBeforeDelete) {
    const entries: DeletedRecordEntry[] = [];

    for (const [deletedTable, ids] of deletions) {
      entries.push(
        ...(await readDeletedRecords(operationContext, deletedTable, [
          ...ids.values(),
        ]))
      );
    }

    await onBeforeDelete(
      [
        ...entries,
        ...unlinkedRecords.map((unlinkedRecord) => ({
          type: 'unlinked' as const,
          ...unlinkedRecord,
        })),
      ],
      store.session
    );
  }

  let deletedInTable = 0;

  for (const [deletedTable, ids] of deletions) {
    const objectIds = [...ids.values()];
    const removedDocuments = await store.deleteRecords(deletedTable, objectIds);
    const removedObjectIds = removedDocuments.map((document) => document._id);
    const baseCount = removedDocuments.filter(
      (document) => document.variantOf === null
    ).length;
    const freedBytes = removedDocuments.reduce(
      (total, document) => total + (document.sizeBytes ?? 0),
      0
    );

    await store.deleteUniqueKeys(deletedTable, removedObjectIds);
    await store.deleteOutgoingReferences(deletedTable, removedObjectIds);
    await reserveStorage(
      store.scope.organizationId,
      -freedBytes,
      null,
      store.session
    );
    await adjustTableCounters(
      store.scope,
      deletedTable,
      { recordCount: -baseCount, storageBytes: -freedBytes },
      store.session
    );

    if (deletedTable === table) deletedInTable = baseCount;
  }

  return deletedInTable;
};

/** Options of a read. */
export type RecordReadInput = RecordReadOptions & {
  variant?: RecordVariantChain;
  include?: PlainObject;
  /**
   * Records the caller may read, joined with `and` to the query: the public
   * scope of the public token (spec §10.2.6). A record outside it does not
   * exist for the caller.
   */
  accessFilter?: FilterNode | null;
  /**
   * Checks and scopes a table reached by `include` (spec §4.6). Without it,
   * every included record is returned as it is.
   */
  resolveTableAccess?: (table: string) => IncludedTableAccess;
};

/** Access to an included table when the caller set none. */
const OPEN_TABLE_ACCESS: IncludedTableAccess = {
  accessFilter: null,
  shapeRecord: (record) => record,
};

/** Picks the variant to serve for each record of a page. */
export const loadServedVariants = async (
  store: RecordStore,
  table: string,
  records: RecordDocument[],
  variant: RecordVariantChain | undefined
): Promise<Map<string, RecordDocument>> => {
  const keyChain = await getVariantKeyChain(variant);

  if (keyChain.length === 0 || records.length === 0) return new Map();

  const variants = await store.findVariants(
    table,
    records.map((record) => record._id),
    keyChain
  );
  const variantsByRecord = new Map<string, Map<string, RecordDocument>>();

  for (const candidate of variants) {
    const baseId = candidate.variantOf?.toHexString();

    if (!baseId || !candidate.variantKey) continue;

    const recordVariants = variantsByRecord.get(baseId) ?? new Map();

    recordVariants.set(candidate.variantKey, candidate);
    variantsByRecord.set(baseId, recordVariants);
  }

  const servedVariants = new Map<string, RecordDocument>();

  for (const [baseId, recordVariants] of variantsByRecord) {
    const variantKey = pickVariantKey(keyChain, new Set(recordVariants.keys()));
    const servedVariant = variantKey
      ? recordVariants.get(variantKey)
      : undefined;

    if (servedVariant) servedVariants.set(baseId, servedVariant);
  }

  return servedVariants;
};

/**
 * Reads one record (spec §9.1).
 *
 * @throws DatabaseError `RECORD_NOT_FOUND`.
 */
export const getRecord = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string,
  options: RecordReadInput
): Promise<DatabaseRecordAPI> => {
  const context = await operationContext.getTable(table);

  const objectId = parseRecordId(table, recordId);
  const record = options.accessFilter
    ? ((
        await operationContext.store.queryRecords(table, {
          filter: {
            $and: [{ _id: objectId }, filterToMongo(options.accessFilter)],
          },
          sort: { _id: 1 },
          limit: 1,
        })
      )[0] ?? null)
    : await operationContext.store.findRecord(table, objectId);

  if (!record) return recordNotFound(table, recordId);

  const servedVariants = await loadServedVariants(
    operationContext.store,
    table,
    [record],
    options.variant
  );

  const included = (
    await loadIncludedRelations({
      operationContext,
      context,
      records: [record],
      include: options.include,
      mode: 'get',
      locale: options.locale,
      fallbackLocale: options.fallbackLocale,
      variant: options.variant,
      resolveTableAccess:
        options.resolveTableAccess ?? (() => OPEN_TABLE_ACCESS),
    })
  ).get(record._id.toHexString());
  const apiRecord = toRecordAPI(
    context,
    record,
    servedVariants.get(record._id.toHexString()) ?? null,
    { ...options, withVariant: options.variant !== undefined }
  );

  return included ? { ...apiRecord, included } : apiRecord;
};

/** Query of a list. */
export type RecordListInput = RecordReadInput & {
  /** Filtering and ordering may target distinct languages in the CMS grid. */
  filterLocale?: Locale;
  sortLocale?: Locale;
  where?: WhereInput;
  orderBy?: Record<string, 'asc' | 'desc'>;
  limit?: number;
  cursor?: string;
};

/**
 * Lists the records of a table (spec §9.3): filters of the closed DSL, sort,
 * cursor pagination, locale and variant.
 */
export const listRecords = async (
  operationContext: RecordOperationContext,
  table: string,
  query: RecordListInput
): Promise<{ records: DatabaseRecordAPI[]; cursor: string | null }> => {
  const context = await operationContext.getTable(table);
  const { store } = operationContext;

  // The public token sends its query as free JSON
  if (query.limit !== undefined && !Number.isInteger(query.limit)) {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { table, field: 'limit' },
      'limit must be an integer.'
    );
  }

  const defaultQueryLocale = query.locale ?? context.locales.defaultLocale;
  const filterNode = parseFilter(query.where, context.analysis, {
    locale: query.filterLocale ?? defaultQueryLocale,
  });
  const sortKeys = parseOrderBy(query.orderBy, context.analysis, {
    locale: query.sortLocale ?? defaultQueryLocale,
  });
  const mongoSortKeys = toMongoSortKeys(sortKeys);
  const limit = Math.min(
    Math.max(query.limit ?? DATABASE_LIMITS.defaultPageSize, 1),
    DATABASE_LIMITS.maxPageSize
  );
  const filters: RecordFilter[] = [
    filterToMongo(filterNode),
    ...(query.accessFilter ? [filterToMongo(query.accessFilter)] : []),
  ];

  if (query.cursor) {
    filters.push(getCursorCondition(query.cursor, mongoSortKeys));
  }

  const documents = await store.queryRecords(table, {
    filter: { $and: filters },
    sort: toMongoSort(mongoSortKeys),
    limit: limit + 1,
    collation: getSortCollation(sortKeys),
  });
  const page = documents.slice(0, limit);
  const lastRecord = page.at(-1);
  const servedVariants = await loadServedVariants(
    store,
    table,
    page,
    query.variant
  );
  const includedRelations = await loadIncludedRelations({
    operationContext,
    context,
    records: page,
    include: query.include,
    mode: 'list',
    locale: query.locale,
    fallbackLocale: query.fallbackLocale,
    variant: query.variant,
    resolveTableAccess: query.resolveTableAccess ?? (() => OPEN_TABLE_ACCESS),
  });
  const variantCounts = context.definition.options.variants.enabled
    ? await store.countVariantsByRecord(
        table,
        page.map((record) => record._id)
      )
    : new Map<string, number>();

  return {
    records: page.map((record) => {
      const recordId = record._id.toHexString();

      return {
        ...toRecordAPI(context, record, servedVariants.get(recordId) ?? null, {
          ...query,
          withVariant: query.variant !== undefined,
        }),
        ...(context.definition.options.variants.enabled
          ? { variantCount: variantCounts.get(recordId) ?? 0 }
          : {}),
        ...(includedRelations.has(recordId)
          ? { included: includedRelations.get(recordId) }
          : {}),
      };
    }),
    cursor:
      documents.length > limit && lastRecord
        ? encodeCursor(lastRecord, mongoSortKeys)
        : null,
  };
};

/**
 * Inserts records, all or none.
 *
 * @returns Their ids, in order.
 */
export const insertRecords = async (
  operationContext: RecordOperationContext,
  table: string,
  records: PlainObject[],
  options: RecordWriteOptions
): Promise<string[]> => {
  const context = await operationContext.getTable(table);

  if (records.length > DATABASE_LIMITS.maxBatchOperations) {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { table, limit: DATABASE_LIMITS.maxBatchOperations },
      `Insert at most ${DATABASE_LIMITS.maxBatchOperations} records at once.`
    );
  }

  if (records.length === 0) return [];

  const inserted = await operationContext.store.withTransaction((store) =>
    insertManyRecords(
      withStore(operationContext, store),
      context,
      records.map((input) => ({ input })),
      options
    )
  );

  return inserted.map((record) => record._id.toHexString());
};

/**
 * Updates a record.
 *
 * @returns The record, as read without locale.
 */
export const updateRecord = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string,
  patch: PlainObject,
  options: RecordUpdateOptions
): Promise<DatabaseRecordAPI> => {
  const context = await operationContext.getTable(table);
  const updated = await operationContext.store.withTransaction((store) =>
    updateOneRecord(
      withStore(operationContext, store),
      context,
      recordId,
      patch,
      options
    )
  );

  return toRecordAPI(context, updated, null);
};

/**
 * Loads a record before an update, for the permission checks that depend on
 * it (source locale of a reviewer's write).
 *
 * @throws DatabaseError `RECORD_NOT_FOUND`.
 */
export const findRecordForWrite = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string
): Promise<{ context: TableContext; record: RecordDocument }> => {
  const context = await operationContext.getTable(table);
  const record = await operationContext.store.findRecord(
    table,
    parseRecordId(table, recordId)
  );

  if (!record) return recordNotFound(table, recordId);

  return { context, record };
};

/**
 * Deletes records and applies `onDelete` to the records referencing them.
 *
 * @param onBeforeDelete - Receives what the deletion removes.
 * @returns The number of records of `table` deleted.
 */
export const deleteRecords = async (
  operationContext: RecordOperationContext,
  table: string,
  recordIds: string[],
  onBeforeDelete?: RecordDeletionListener
): Promise<number> => {
  const context = await operationContext.getTable(table);

  assertWritable(context);

  const objectIds = recordIds.flatMap((recordId) => {
    const objectId = toRecordObjectId(recordId);

    return objectId ? [objectId] : [];
  });

  if (objectIds.length === 0) return 0;

  return operationContext.store.withTransaction((store) =>
    deleteRecordsWithReferences(
      withStore(operationContext, store),
      table,
      objectIds,
      onBeforeDelete
    )
  );
};

/** One write of a batch, as received. */
export type BatchOperationInput =
  | {
      type: 'insert';
      table: string;
      operationId: string;
      data: PlainObject;
      options?: RecordWriteOptions;
    }
  | {
      type: 'update';
      table: string;
      recordId: string;
      patch: PlainObject;
      options?: RecordUpdateOptions;
    }
  | { type: 'delete'; table: string; recordId: string };

/** Replaces the id placeholders of earlier insertions (`intlayer:insert:<operationId>`). */
const resolvePlaceholders = (
  value: unknown,
  insertedIds: Map<string, string>
): unknown => {
  if (
    typeof value === 'string' &&
    value.startsWith(BATCH_INSERT_REFERENCE_PREFIX)
  ) {
    const operationId = value.slice(BATCH_INSERT_REFERENCE_PREFIX.length);
    const insertedId = insertedIds.get(operationId);

    if (!insertedId) {
      throw new DatabaseError(
        'INVALID_ARGUMENTS',
        { operationId },
        `"${value}" does not name an earlier insertion of the batch.`
      );
    }

    return insertedId;
  }
  if (Array.isArray(value)) {
    return value.map((entry) => resolvePlaceholders(entry, insertedIds));
  }
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        resolvePlaceholders(entry, insertedIds),
      ])
    );
  }

  return value;
};

/**
 * Runs writes on several tables in one transaction (spec §9.1): all of them,
 * or none when the server supports transactions.
 *
 * @returns One result per operation, in order, and the tables written.
 */
export const runBatch = async (
  operationContext: RecordOperationContext,
  operations: BatchOperationInput[]
): Promise<{ results: PlainObject[]; tables: TableContext[] }> => {
  if (operations.length > DATABASE_LIMITS.maxBatchOperations) {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { limit: DATABASE_LIMITS.maxBatchOperations },
      `A batch holds at most ${DATABASE_LIMITS.maxBatchOperations} operations.`
    );
  }

  const tables = new Map<string, TableContext>();

  for (const operation of operations) {
    if (!tables.has(operation.table)) {
      tables.set(
        operation.table,
        await operationContext.getTable(operation.table)
      );
    }
  }

  const results = await operationContext.store.withTransaction(
    async (store) => {
      const transactionContext = withStore(operationContext, store);
      const insertedIds = new Map<string, string>();
      const operationResults: PlainObject[] = [];

      for (const operation of operations) {
        const context = tables.get(operation.table) as TableContext;

        switch (operation.type) {
          case 'insert': {
            const inserted = await insertOneRecord(
              transactionContext,
              context,
              resolvePlaceholders(operation.data, insertedIds) as PlainObject,
              operation.options ?? {}
            );
            const id = inserted._id.toHexString();

            insertedIds.set(operation.operationId, id);
            operationResults.push({ type: 'insert', id });
            break;
          }
          case 'update': {
            const updated = await updateOneRecord(
              transactionContext,
              context,
              resolvePlaceholders(operation.recordId, insertedIds) as string,
              resolvePlaceholders(operation.patch, insertedIds) as PlainObject,
              operation.options ?? {}
            );

            operationResults.push({
              type: 'update',
              record: toRecordAPI(context, updated, null),
            });
            break;
          }
          case 'delete': {
            assertWritable(context);

            const recordId = toRecordObjectId(
              resolvePlaceholders(operation.recordId, insertedIds) as string
            );
            const deleted = recordId
              ? await deleteRecordsWithReferences(
                  transactionContext,
                  operation.table,
                  [recordId]
                )
              : 0;

            operationResults.push({ type: 'delete', deleted });
            break;
          }
        }
      }

      return operationResults;
    }
  );

  return { results, tables: [...tables.values()] };
};

/**
 * Records of other tables referencing a record, grouped by table and field
 * (spec §4.6, UI-40).
 */
export const getIncomingReferenceGroups = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string
): Promise<IncomingReferenceGroupAPI[]> => {
  await operationContext.getTable(table);

  const references = await operationContext.store.findIncomingReferences(
    table,
    [parseRecordId(table, recordId)]
  );
  const groups = new Map<string, IncomingReferenceGroupAPI>();

  for (const reference of references) {
    const key = `${reference.fromTable}\0${reference.field}`;
    const group = groups.get(key) ?? {
      table: reference.fromTable,
      field: reference.field,
      onDelete: reference.onDelete,
      count: 0,
      recordIds: [],
    };

    group.count += 1;
    if (group.recordIds.length < 10) {
      group.recordIds.push(reference.fromId.toHexString());
    }
    groups.set(key, group);
  }

  return [...groups.values()];
};

/** Variants of a record (spec §8.3). */
export const listRecordVariants = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string
): Promise<{ context: TableContext; variants: RecordDocument[] }> => {
  const { context, record } = await findRecordForWrite(
    operationContext,
    table,
    recordId
  );

  return {
    context,
    variants: await operationContext.store.findVariants(table, [record._id]),
  };
};

/**
 * Creates or updates a variant of a record (spec §8.3). `variantKey` must be
 * the key of `variant`; unique fields and references cannot be overridden.
 */
export const upsertRecordVariant = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string,
  variantKey: string,
  variant: RecordVariantValue,
  data: PlainObject,
  options: RecordWriteOptions
): Promise<{ context: TableContext; variant: RecordDocument }> => {
  const context = await operationContext.getTable(table);

  assertWritable(context);
  assertVariantAllowed(variant, {
    table,
    options: context.definition.options.variants,
  });

  if ((await getVariantKey(variant)) !== variantKey) {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { table, variantKey },
      'The variant key of the URL does not match the variant.'
    );
  }

  const protectedFields = findProtectedVariantFields(
    data,
    context.protectedVariantFields
  );

  if (protectedFields.length) {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { table, fields: protectedFields },
      `A variant cannot override unique fields or references: ${protectedFields.join(', ')}.`
    );
  }

  const storedVariant = await operationContext.store.withTransaction(
    async (store) => {
      const base = await store.findRecord(
        table,
        parseRecordId(table, recordId)
      );

      if (!base) return recordNotFound(table, recordId);

      const [previousVariant] = await store.findVariants(
        table,
        [base._id],
        [variantKey]
      );
      const now = new Date();
      const prepared = prepareVariantData({
        context,
        base,
        previousVariant,
        input: data,
        locale: options.locale,
        now,
      });
      const variantWithoutSize: Omit<RecordDocument, 'sizeBytes'> = {
        _id: previousVariant?._id ?? new Types.ObjectId(),
        projectId: store.scope.projectId,
        environmentId: store.scope.environmentId,
        table,
        variantOf: base._id,
        variant,
        variantKey,
        data: prepared.data,
        sourceLocale: base.sourceLocale,
        translations: prepared.translations,
        schemaVersion: context.document.version,
        schemaValid: true,
        createdAt: previousVariant?.createdAt ?? now,
        updatedAt: now,
        createdBy: previousVariant?.createdBy ?? operationContext.actor,
        updatedBy: operationContext.actor,
      };
      const nextVariant: RecordDocument = {
        ...variantWithoutSize,
        sizeBytes: measureRecord(table, variantWithoutSize),
      };
      const deltaBytes =
        nextVariant.sizeBytes - (previousVariant?.sizeBytes ?? 0);

      await reserveStorage(
        store.scope.organizationId,
        deltaBytes,
        operationContext.storageLimitBytes,
        store.session
      );

      if (previousVariant) {
        const { _id: _variantId, ...fields } = nextVariant;
        const isUpdated = await store.replaceRecordFields(
          table,
          previousVariant._id,
          previousVariant.updatedAt,
          fields
        );

        if (!isUpdated) {
          if (!store.session) {
            await reserveStorage(store.scope.organizationId, -deltaBytes, null);
          }
          throw new DatabaseError(
            'RECORD_MODIFIED',
            { table, id: recordId, variantKey },
            'The variant was modified in the meantime: reload it and retry.'
          );
        }
      } else {
        await store.insertVariant(nextVariant);
      }

      await adjustTableCounters(
        store.scope,
        table,
        { storageBytes: deltaBytes },
        store.session
      );

      return nextVariant;
    }
  );

  return { context, variant: storedVariant };
};

/**
 * Deletes a variant of a record.
 *
 * @param onBeforeDelete - Receives the variant before its deletion.
 * @returns Whether a variant was deleted.
 */
export const deleteRecordVariant = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string,
  variantKey: string,
  onBeforeDelete?: RecordDeletionListener
): Promise<boolean> => {
  const context = await operationContext.getTable(table);

  assertWritable(context);

  return operationContext.store.withTransaction(async (store) => {
    const baseId = parseRecordId(table, recordId);

    if (onBeforeDelete) {
      const variants = await store.findVariants(table, [baseId], [variantKey]);

      await onBeforeDelete(
        variants.map((record) => ({
          type: 'deleted',
          record,
          tableVersion: context.document.version,
        })),
        store.session
      );
    }

    const deleted = await store.deleteVariant(table, baseId, variantKey);

    if (!deleted) return false;

    await reserveStorage(
      store.scope.organizationId,
      -deleted.sizeBytes,
      null,
      store.session
    );
    await adjustTableCounters(
      store.scope,
      table,
      { storageBytes: -deleted.sizeBytes },
      store.session
    );

    return true;
  });
};

type PromoteVariantOptions = {
  /** Keep the variant once its base record holds its values. */
  keepVariant?: boolean;
};

/** Applies a variant to its base record, then deletes it unless it is kept. */
const promoteStoredVariant = async (
  operationContext: RecordOperationContext,
  context: TableContext,
  base: RecordDocument,
  variant: RecordDocument,
  keepVariant: boolean
): Promise<RecordDocument> => {
  const { store } = operationContext;
  const table = context.definition.name;
  const promoted = promoteVariantData(context, base, variant);
  const updated = await updateStoredRecord(
    operationContext,
    context,
    base,
    promoted
  );

  if (keepVariant) return updated;

  await store.deleteVariant(table, base._id, variant.variantKey ?? '');
  await reserveStorage(
    store.scope.organizationId,
    -variant.sizeBytes,
    null,
    store.session
  );
  await adjustTableCounters(
    store.scope,
    table,
    { storageBytes: -variant.sizeBytes },
    store.session
  );

  return updated;
};

/**
 * Promotes a variant into its base record (spec §8.3).
 *
 * @returns The base record, as read without locale.
 */
export const promoteRecordVariant = async (
  operationContext: RecordOperationContext,
  table: string,
  recordId: string,
  variantKey: string,
  { keepVariant = false }: PromoteVariantOptions = {}
): Promise<DatabaseRecordAPI> => {
  const context = await operationContext.getTable(table);

  assertWritable(context);

  const updated = await operationContext.store.withTransaction(
    async (store) => {
      const transactionContext = withStore(operationContext, store);
      const base = await store.findRecord(
        table,
        parseRecordId(table, recordId)
      );

      if (!base) return recordNotFound(table, recordId);

      const [variant] = await store.findVariants(
        table,
        [base._id],
        [variantKey]
      );

      if (!variant) {
        throw new DatabaseError(
          'RECORD_NOT_FOUND',
          { table, id: recordId, variantKey },
          `Record "${recordId}" has no variant "${variantKey}".`
        );
      }

      return promoteStoredVariant(
        transactionContext,
        context,
        base,
        variant,
        keepVariant
      );
    }
  );

  return toRecordAPI(context, updated, null);
};

/**
 * Promotes or deletes a variant on every record of a table (end of an A/B
 * test, spec §8.3). A promoted variant is deleted unless `keepVariant` is set;
 * a variant that fails to promote always stays.
 *
 * @returns Records processed and failures.
 */
export const runTableVariantAction = async (
  operationContext: RecordOperationContext,
  table: string,
  variantKey: string,
  action: 'promote' | 'delete',
  options: PromoteVariantOptions = {}
): Promise<{
  processed: number;
  total: number;
  failures: { recordId: string; reason: string }[];
}> => {
  const context = await operationContext.getTable(table);

  assertWritable(context);

  if (action === 'delete') {
    const deletedCount = await operationContext.store.withTransaction(
      async (store) => {
        const deletion = await store.deleteTableVariants(table, variantKey);

        await reserveStorage(
          store.scope.organizationId,
          -deletion.freedBytes,
          null,
          store.session
        );
        await adjustTableCounters(
          store.scope,
          table,
          { storageBytes: -deletion.freedBytes },
          store.session
        );

        return deletion.deletedCount;
      }
    );

    return { processed: deletedCount, total: deletedCount, failures: [] };
  }

  const variants = await operationContext.store.findTableVariants(
    table,
    variantKey
  );
  const failures: { recordId: string; reason: string }[] = [];
  let processed = 0;

  for (const variant of variants) {
    const recordId = variant.variantOf?.toHexString() ?? '';

    try {
      await promoteRecordVariant(
        operationContext,
        table,
        recordId,
        variantKey,
        options
      );
      processed += 1;
    } catch (error) {
      failures.push({
        recordId,
        reason: (error as Error).message ?? 'UNKNOWN_ERROR',
      });
    }
  }

  return { processed, total: variants.length, failures };
};

/** Most records an export returns: the promotion threshold of shared storage. */
const MAX_EXPORTED_RECORDS = 20_000;

/**
 * Exports records of a table: every record, or the given ids.
 *
 * @param locale - Resolve translatable fields to this locale; all locales otherwise.
 */
export const exportRecords = async (
  operationContext: RecordOperationContext,
  table: string,
  recordIds: string[] | undefined,
  locale: Locale | undefined
): Promise<{ context: TableContext; records: DatabaseRecordAPI[] }> => {
  const context = await operationContext.getTable(table);
  const filter: RecordFilter = recordIds?.length
    ? {
        _id: {
          $in: recordIds.flatMap((recordId) => {
            const objectId = toRecordObjectId(recordId);

            return objectId ? [objectId] : [];
          }),
        },
      }
    : {};
  const records: DatabaseRecordAPI[] = [];

  for await (const record of operationContext.store.iterateRecords(
    table,
    filter
  )) {
    records.push(toRecordAPI(context, record, null, { locale }));

    if (records.length >= MAX_EXPORTED_RECORDS) break;
  }

  return { context, records };
};

/** Entries an import writes in one transaction. */
const IMPORT_BATCH_SIZE = 100;

/** Parts a refused batch is split in, to isolate the entries refused. */
const IMPORT_SPLIT_COUNT = 10;

/** Entry of an import, ready to be written. */
type ImportEntry = {
  /** Id as received, for the report. */
  recordId?: string;
  /** Set before the first attempt, so a second one never inserts twice. */
  objectId: Types.ObjectId;
  data: PlainObject;
};

/**
 * Writes entries of an import in order, all or none: consecutive insertions
 * go together, an entry whose id is stored replaces its fields.
 *
 * @returns What was done of each entry.
 */
const writeImportEntries = async (
  operationContext: RecordOperationContext,
  context: TableContext,
  entries: ImportEntry[]
): Promise<Record<'inserted' | 'replaced', number>> => {
  const existing = await operationContext.store.findRecords(
    context.definition.name,
    entries.map((entry) => entry.objectId)
  );
  const storedRecords = new Map(
    existing.map((record): [string, RecordDocument] => [
      record._id.toHexString(),
      record,
    ])
  );
  let insertions = new Map<string, RecordInsertion>();
  let replaced = 0;

  const flushInsertions = async (): Promise<void> => {
    if (insertions.size === 0) return;

    const inserted = await insertManyRecords(
      operationContext,
      context,
      [...insertions.values()],
      {}
    );

    for (const record of inserted) {
      storedRecords.set(record._id.toHexString(), record);
    }
    insertions = new Map();
  };

  for (const { objectId, data } of entries) {
    const id = objectId.toHexString();

    if (!storedRecords.has(id) && !insertions.has(id)) {
      insertions.set(id, { input: data, recordId: objectId });
      continue;
    }

    // Writes keep their order: an update may free a unique value, or follow
    // the insertion of the same id
    await flushInsertions();
    storedRecords.set(
      id,
      await patchStoredRecord(
        operationContext,
        context,
        storedRecords.get(id) as RecordDocument,
        data,
        {}
      )
    );
    replaced += 1;
  }

  await flushInsertions();

  return { inserted: entries.length - replaced, replaced };
};

/** Splits a list in parts of `size` items. */
const toParts = <Item>(items: Item[], size: number): Item[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  );

/** Forgets the references to records a replaced table no longer holds. */
const forgetMissingReferences = async (
  store: RecordStore,
  table: string
): Promise<void> => {
  const referencedIds = await store.findReferencedIds(table);
  const existingIds = await store.findExistingIds(table, referencedIds);

  await store.deleteIncomingReferences(
    table,
    referencedIds.filter((id) => !existingIds.has(id.toHexString()))
  );
};

/**
 * Imports records (spec §10.1): an entry with the `_id` of an existing record
 * replaces its fields; any other entry is inserted, with its `_id` when it
 * is a valid id. `replace` empties the table first. Entries are written by
 * batches, with the same report as one by one.
 *
 * @returns Report of the import, and failures per entry.
 */
export const importRecords = async (
  operationContext: RecordOperationContext,
  table: string,
  mode: 'upsert' | 'replace',
  entries: PlainObject[]
): Promise<{
  report: Record<'inserted' | 'replaced' | 'skipped' | 'failed', number>;
  failures: { recordId?: string; reason: string }[];
}> => {
  const context = await operationContext.getTable(table);

  assertWritable(context);

  if (mode === 'replace') {
    await clearTableRecords(operationContext.store, table, {
      keepsIncomingReferences: true,
    });
  }

  const report = { inserted: 0, replaced: 0, skipped: 0, failed: 0 };
  const failures: { recordId?: string; reason: string }[] = [];

  const importEntries: ImportEntry[] = [];

  for (const { _id: rawId, ...data } of entries) {
    if (Object.keys(data).length === 0) {
      report.skipped += 1;
      continue;
    }

    const recordId = typeof rawId === 'string' ? rawId : undefined;

    importEntries.push({
      ...(recordId ? { recordId } : {}),
      objectId:
        (recordId ? toRecordObjectId(recordId) : null) ?? new Types.ObjectId(),
      data,
    });
  }

  /** Writes a batch, or its parts in order once refused, down to one entry. */
  const importBatch = async (batch: ImportEntry[]): Promise<void> => {
    try {
      const written = await operationContext.store.withTransaction((store) =>
        writeImportEntries(withStore(operationContext, store), context, batch)
      );

      // Counted once committed: the driver may run the transaction again
      report.inserted += written.inserted;
      report.replaced += written.replaced;
    } catch (error) {
      if (batch.length > 1) {
        const partSize = Math.ceil(batch.length / IMPORT_SPLIT_COUNT);

        for (const part of toParts(batch, partSize)) await importBatch(part);
        return;
      }

      const recordId = batch[0]?.recordId;

      report.failed += 1;
      failures.push({
        ...(recordId ? { recordId } : {}),
        reason: (error as Error).message ?? 'UNKNOWN_ERROR',
      });
    }
  };

  // Without a transaction, a refused batch would leave part of its writes
  const batchSize = (await operationContext.store.supportsTransactions())
    ? IMPORT_BATCH_SIZE
    : 1;

  for (const batch of toParts(importEntries, batchSize)) {
    await importBatch(batch);
  }

  if (mode === 'replace') {
    await forgetMissingReferences(operationContext.store, table);
  }

  return { report, failures };
};
