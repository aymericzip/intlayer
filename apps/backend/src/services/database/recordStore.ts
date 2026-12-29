import { sendDatabaseUpdate } from '@controllers/eventListener.controller';
import { logger } from '@logger';
// Default import: Bun does not expose `connection` as a named export of the
// CommonJS build of Mongoose
import mongoose, { type mongo, Types } from 'mongoose';
import type {
  DatabaseScope,
  RecordDocument,
  ReferenceDocument,
  UniqueKeyDocument,
} from '@/types/database.types';
import type { RecordFilter } from './filterToMongo';

/*
 * Data plane of Intlayer Database on MongoDB (spec §6.1, §6.3): the only
 * module that reads or writes `database_records`, `database_references` and
 * `database_unique_keys`. Every query goes through `scoped()`, which injects
 * the project and environment of the session: a caller cannot forget them.
 *
 * A record keeps its id when it is copied to another environment, and the
 * environments share one collection: the id is stored as `recordId`, unique in
 * its scope, and only this module knows the `_id` of MongoDB.
 */

/** Collection of the records of every table in shared storage. */
const RECORDS_COLLECTION = 'database_records';
/** Index of the references between records (spec §4.6). */
const REFERENCES_COLLECTION = 'database_references';
/** Values of the `unique` indexes in shared storage (spec §6.3). */
const UNIQUE_KEYS_COLLECTION = 'database_unique_keys';

/** Code of a MongoDB duplicate key error. */
const DUPLICATE_KEY_ERROR_CODE = 11000;

/** Whether an error is a duplicate key error of MongoDB. */
export const isDuplicateKeyError = (error: unknown): boolean =>
  (error as { code?: number } | null)?.code === DUPLICATE_KEY_ERROR_CODE;

/** Database of the Mongoose connection. */
const getDatabase = (): mongo.Db => {
  const database = mongoose.connection.db;

  if (!database) throw new Error('MongoDB is not connected.');

  return database;
};

/** Record as stored: its id is `recordId`, `_id` belongs to MongoDB. */
type StoredRecord = RecordDocument & { recordId: Types.ObjectId };
type StoredFilter = mongo.Filter<StoredRecord>;

/** Stored form of a record. */
const toStoredRecord = (record: RecordDocument): StoredRecord => ({
  ...record,
  _id: new Types.ObjectId(),
  recordId: record._id,
});

/** Record as the services know it. */
const fromStoredRecord = ({
  recordId,
  ...record
}: StoredRecord): RecordDocument => ({ ...record, _id: recordId });

/** Stored form of a filter on records, at any depth. */
const toStoredFilter = (filter: RecordFilter): StoredFilter =>
  Object.fromEntries(
    Object.entries(filter).map(([key, value]) => {
      if (key === '_id') return ['recordId', value];
      if (key === '$and' || key === '$or' || key === '$nor') {
        return [key, (value as RecordFilter[]).map(toStoredFilter)];
      }

      return [key, value];
    })
  );

const getRecordsCollection = () =>
  getDatabase().collection<StoredRecord>(RECORDS_COLLECTION);
const getReferencesCollection = () =>
  getDatabase().collection<ReferenceDocument>(REFERENCES_COLLECTION);
const getUniqueKeysCollection = () =>
  getDatabase().collection<UniqueKeyDocument>(UNIQUE_KEYS_COLLECTION);

/** Volume of one table of one environment, measured on its documents. */
export type MeasuredTable = {
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  table: string;
  /** Base records, variants excluded. */
  recordCount: number;
  /** Bytes of every document, variants included. */
  storageBytes: number;
};

/**
 * Measures the tables of projects from their stored documents, for the
 * reconciliation of the storage counters (spec §6.6).
 *
 * @param projectIds - Projects of one organization.
 */
export const measureProjectTables = (
  projectIds: Types.ObjectId[]
): Promise<MeasuredTable[]> =>
  getRecordsCollection()
    .aggregate<MeasuredTable>([
      { $match: { projectId: { $in: projectIds } } },
      {
        $group: {
          _id: {
            projectId: '$projectId',
            environmentId: '$environmentId',
            table: '$table',
          },
          recordCount: {
            $sum: { $cond: [{ $eq: ['$variantOf', null] }, 1, 0] },
          },
          storageBytes: { $sum: { $ifNull: ['$sizeBytes', 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          projectId: '$_id.projectId',
          environmentId: '$_id.environmentId',
          table: '$_id.table',
          recordCount: 1,
          storageBytes: 1,
        },
      },
    ])
    .toArray();

/**
 * Deletes every record of projects, in all their environments, with their
 * references and unique keys. The storage counters are left to the caller.
 *
 * @param projectIds - Projects being deleted.
 */
export const deleteProjectRecords = async (
  projectIds: Types.ObjectId[]
): Promise<void> => {
  const filter = { projectId: { $in: projectIds } };

  await getRecordsCollection().deleteMany(filter);
  await getReferencesCollection().deleteMany(filter);
  await getUniqueKeysCollection().deleteMany(filter);
};

/**
 * Named variants of a table in one scope: the variant keys of its records,
 * object variants (`sha256:`) excluded.
 *
 * @param scope - Project and environment.
 * @param table - Table name.
 */
export const findTableVariantNames = async (
  scope: Pick<DatabaseScope, 'projectId' | 'environmentId'>,
  table: string
): Promise<string[]> => {
  const variantKeys = await getRecordsCollection().distinct('variantKey', {
    projectId: scope.projectId,
    environmentId: scope.environmentId,
    table,
    variantOf: { $ne: null },
  });

  return (variantKeys as unknown[])
    .filter(
      (variantKey): variantKey is string =>
        typeof variantKey === 'string' && !variantKey.startsWith('sha256:')
    )
    .sort();
};

/** Indexes of the records stored before `recordId`, when `_id` was the id. */
const LEGACY_ID_INDEXES = [
  'scope_table_pendingTranslations',
  'scope_table_variantOf_id',
];

/** Gives their `recordId` to the records stored before it, once. */
const migrateRecordIds = async (): Promise<void> => {
  const collection = getRecordsCollection();
  const indexes = await collection
    .listIndexes()
    .toArray()
    // The collection does not exist yet
    .catch(() => []);
  const legacyIndexes = LEGACY_ID_INDEXES.filter((name) =>
    indexes.some((index) => index.name === name)
  );

  if (legacyIndexes.length === 0) return;

  await collection.updateMany({ recordId: { $exists: false } }, [
    { $set: { recordId: '$_id' } },
  ]);

  // Dropped last: an interrupted migration starts again
  for (const name of legacyIndexes) await collection.dropIndex(name);
};

/**
 * Creates the indexes of the data plane. Shared storage only indexes the
 * scope (spec §6.3): a table is scanned within its scope, bounded by the
 * promotion threshold.
 */
export const ensureRecordStoreIndexes = async (): Promise<void> => {
  await migrateRecordIds();
  await getRecordsCollection().createIndexes([
    {
      key: { projectId: 1, environmentId: 1, table: 1, recordId: 1 },
      name: 'scope_table_recordId',
      unique: true,
    },
    {
      key: {
        projectId: 1,
        environmentId: 1,
        table: 1,
        variantOf: 1,
        recordId: 1,
      },
      name: 'scope_table_variantOf_recordId',
    },
    {
      key: { projectId: 1, environmentId: 1, table: 1, updatedAt: -1 },
      name: 'scope_table_updatedAt',
    },
    {
      // Records Auto-fill still has to translate (spec §7.4)
      key: { projectId: 1, environmentId: 1, table: 1, recordId: 1 },
      name: 'scope_table_pendingRecordTranslations',
      partialFilterExpression: { hasPendingTranslations: true },
    },
  ]);
  await getReferencesCollection().createIndexes([
    {
      key: { projectId: 1, environmentId: 1, toTable: 1, toId: 1 },
      name: 'scope_target',
    },
    {
      key: { projectId: 1, environmentId: 1, fromTable: 1, fromId: 1 },
      name: 'scope_source',
    },
  ]);
  await getUniqueKeysCollection().createIndexes([
    {
      key: {
        projectId: 1,
        environmentId: 1,
        table: 1,
        field: 1,
        locale: 1,
        value: 1,
      },
      name: 'scope_unique_value',
      unique: true,
    },
    {
      key: { projectId: 1, environmentId: 1, table: 1, recordId: 1 },
      name: 'scope_record',
    },
  ]);
};

/** Whether the server accepts transactions: a replica set or a mongos. */
let transactionSupport: Promise<boolean> | null = null;

const supportsTransactions = (): Promise<boolean> => {
  transactionSupport ??= getDatabase()
    .admin()
    .command({ hello: 1 })
    .then((hello) => {
      const isSupported =
        typeof hello.setName === 'string' || hello.msg === 'isdbgrid';

      if (!isSupported) {
        logger.warn(
          'Intlayer Database: MongoDB is a standalone server, batches and cascades run without a transaction.'
        );
      }

      return isSupported;
    })
    .catch(() => false);

  return transactionSupport;
};

/**
 * Sets `hasPendingTranslations` from the translation states written: the
 * indexed flag Auto-fill selects its records with, whatever the path that
 * wrote them (CMS, SDK, import, migration, copy between environments).
 */
export const withPendingTranslationsFlag = <
  Fields extends Partial<RecordDocument>,
>(
  fields: Fields
): Fields & Pick<RecordDocument, 'hasPendingTranslations'> => {
  if (!fields.translations) return fields;

  const hasPendingTranslations = Object.values(fields.translations).some(
    (fieldTranslations) =>
      Object.values(fieldTranslations ?? {}).some(
        (state) => state?.status === 'pending'
      )
  );

  return { ...fields, hasPendingTranslations };
};

/** Value of a `unique` index. */
export type UniqueKeyValue = Pick<
  UniqueKeyDocument,
  'field' | 'locale' | 'value'
>;

/** Value of a `unique` index, with the record holding it. */
export type UniqueKeyEntry = UniqueKeyValue &
  Pick<UniqueKeyDocument, 'recordId'>;

/** Reference held by a record. */
export type OutgoingReference = Omit<
  ReferenceDocument,
  'projectId' | 'environmentId' | 'fromTable' | 'fromId'
>;

/** Reference, with the record holding it. */
export type ReferenceEntry = OutgoingReference &
  Pick<ReferenceDocument, 'fromId'>;

/** Records read at once by `iterateRecords`. */
const ITERATION_PAGE_SIZE = 100;

/** Operations of the data plane of one scope. */
const createRecordOperations = (
  scope: DatabaseScope,
  session?: mongo.ClientSession
) => {
  const scopeFilter = {
    projectId: scope.projectId,
    environmentId: scope.environmentId,
  };
  const options = session ? { session } : {};

  /** Filter of the base records of a table. */
  const scoped = (table: string, filter: RecordFilter = {}): StoredFilter => ({
    ...toStoredFilter(filter),
    ...scopeFilter,
    table,
    variantOf: null,
  });

  /** Filter of the variants of base records. */
  const scopedVariants = (
    table: string,
    baseIds: Types.ObjectId[],
    filter: RecordFilter = {}
  ): StoredFilter => ({
    ...toStoredFilter(filter),
    ...scopeFilter,
    table,
    variantOf: { $in: baseIds },
  });

  /** Deletes exactly the given values of `unique` indexes. */
  const deleteUniqueKeyEntries = async (
    table: string,
    entries: UniqueKeyEntry[]
  ): Promise<void> => {
    if (entries.length === 0) return;

    await getUniqueKeysCollection().deleteMany(
      {
        ...scopeFilter,
        table,
        $or: entries.map(({ recordId, field, locale, value }) => ({
          recordId,
          field,
          locale,
          value,
        })),
      },
      options
    );
  };

  /** Stores references held by records of `fromTable`. */
  const insertOutgoingReferences = async (
    fromTable: string,
    references: ReferenceEntry[]
  ): Promise<void> => {
    if (references.length === 0) return;

    await getReferencesCollection().insertMany(
      references.map((reference) => ({
        ...reference,
        ...scopeFilter,
        fromTable,
      })),
      options
    );
  };

  /**
   * Stores values of `unique` indexes, all or none. A value already held
   * raises the duplicate key error of MongoDB.
   */
  const insertUniqueKeys = async (
    table: string,
    entries: UniqueKeyEntry[]
  ): Promise<void> => {
    if (entries.length === 0) return;

    try {
      await getUniqueKeysCollection().insertMany(
        entries.map((entry) => ({ ...entry, ...scopeFilter, table })),
        { ...options, ordered: true }
      );
    } catch (error) {
      // Without a transaction, undo the keys inserted before the conflict
      if (!session) await deleteUniqueKeyEntries(table, entries);
      throw error;
    }
  };

  /** Records matching a stored filter. */
  const findStored = async (
    filter: StoredFilter,
    findOptions: mongo.FindOptions = {}
  ): Promise<RecordDocument[]> => {
    const records = await getRecordsCollection()
      .find(filter, { ...options, ...findOptions })
      .toArray();

    return records.map(fromStoredRecord);
  };

  /**
   * Stores the values of `unique` indexes nobody holds yet; the others are
   * left to their record.
   */
  const insertMissingUniqueKeys = async (
    table: string,
    entries: UniqueKeyEntry[]
  ): Promise<void> => {
    if (entries.length === 0) return;

    try {
      await getUniqueKeysCollection().insertMany(
        entries.map((entry) => ({ ...entry, ...scopeFilter, table })),
        { ...options, ordered: false }
      );
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  };

  return {
    scope,
    insertOutgoingReferences,
    insertMissingUniqueKeys,
    insertUniqueKeys,
    deleteUniqueKeyEntries,

    findRecord: async (
      table: string,
      recordId: Types.ObjectId
    ): Promise<RecordDocument | null> => {
      const record = await getRecordsCollection().findOne(
        scoped(table, { _id: recordId }),
        options
      );

      return record && fromStoredRecord(record);
    },

    findRecords: (table: string, recordIds: Types.ObjectId[]) =>
      findStored(scoped(table, { _id: { $in: recordIds } })),

    /** Ids of `recordIds` that exist as base records of `table`. */
    findExistingIds: async (
      table: string,
      recordIds: Types.ObjectId[]
    ): Promise<Set<string>> => {
      const records = await getRecordsCollection()
        .find(scoped(table, { _id: { $in: recordIds } }), {
          ...options,
          projection: { recordId: 1 },
        })
        .toArray();

      return new Set(records.map((record) => record.recordId.toHexString()));
    },

    queryRecords: (
      table: string,
      query: {
        filter: RecordFilter;
        sort: Record<string, 1 | -1>;
        limit: number;
        collation?: mongo.CollationOptions;
      }
    ) =>
      findStored(scoped(table, query.filter), {
        // Entries, not a record: the order of the keys is the one of the sort
        sort: Object.entries(query.sort).map(([path, direction]) => [
          path === '_id' ? 'recordId' : path,
          direction,
        ]),
        limit: query.limit,
        ...(query.collation ? { collation: query.collation } : {}),
        maxTimeMS: 2_000,
      }),

    /**
     * Every base record of a table, in id order. Read page by page: a cursor
     * expires after ten idle minutes, which a translation job exceeds.
     */
    iterateRecords: async function* (
      table: string,
      filter: RecordFilter = {}
    ): AsyncGenerator<RecordDocument, void, undefined> {
      let lastRecordId: Types.ObjectId | null = null;

      for (;;) {
        const pageFilter: RecordFilter = lastRecordId
          ? { $and: [filter, { _id: { $gt: lastRecordId } }] }
          : filter;
        const page: RecordDocument[] = await findStored(
          scoped(table, pageFilter),
          { sort: { recordId: 1 }, limit: ITERATION_PAGE_SIZE }
        );

        yield* page;

        lastRecordId = page.at(-1)?._id ?? null;

        if (page.length < ITERATION_PAGE_SIZE) return;
      }
    },

    countRecords: (table: string, filter: RecordFilter = {}) =>
      getRecordsCollection().countDocuments(scoped(table, filter), options),

    /**
     * Number of records of a table holding each id of `ids` in a reference
     * field, in one scan of the table.
     *
     * @param path - Reference field, one id or an array of ids.
     */
    countRecordsByReference: async (
      table: string,
      path: string,
      ids: string[],
      filter: RecordFilter = {}
    ): Promise<Map<string, number>> => {
      const value = `$data.${path}`;
      const counts = await getRecordsCollection()
        .aggregate<{ _id: string; count: number }>(
          [
            {
              $match: scoped(table, {
                $and: [filter, { [`data.${path}`]: { $in: ids } }],
              }),
            },
            {
              // An id repeated in an array counts its record once
              $project: {
                ids: {
                  $setIntersection: [
                    { $cond: [{ $isArray: value }, value, [value]] },
                    ids,
                  ],
                },
              },
            },
            { $unwind: '$ids' },
            { $group: { _id: '$ids', count: { $sum: 1 } } },
          ],
          options
        )
        .toArray();

      return new Map(counts.map((count) => [count._id, count.count]));
    },

    insertRecords: async (records: RecordDocument[]): Promise<void> => {
      if (records.length === 0) return;

      await getRecordsCollection().insertMany(
        records.map((record) =>
          toStoredRecord(withPendingTranslationsFlag(record))
        ),
        options
      );
    },

    /**
     * Replaces the stored fields of a record, if it was not modified since
     * `expectedUpdatedAt`.
     *
     * @returns `false` when the record changed or disappeared.
     */
    replaceRecordFields: async (
      table: string,
      recordId: Types.ObjectId,
      expectedUpdatedAt: Date,
      fields: Partial<RecordDocument>
    ): Promise<boolean> => {
      const result = await getRecordsCollection().updateOne(
        {
          ...scopeFilter,
          table,
          recordId,
          updatedAt: expectedUpdatedAt,
        },
        { $set: withPendingTranslationsFlag(fields) },
        options
      );

      return result.matchedCount === 1;
    },

    /**
     * Deletes base records and their variants.
     *
     * @returns The documents deleted, variants included.
     */
    deleteRecords: async (
      table: string,
      recordIds: Types.ObjectId[]
    ): Promise<RecordDocument[]> => {
      const filter: StoredFilter = {
        ...scopeFilter,
        table,
        $or: [
          { recordId: { $in: recordIds } },
          { variantOf: { $in: recordIds } },
        ],
      };
      const documents = await findStored(filter, {
        projection: { data: 0, translations: 0 },
      });

      await getRecordsCollection().deleteMany(filter, options);

      return documents;
    },

    findVariants: (
      table: string,
      baseIds: Types.ObjectId[],
      variantKeys?: string[]
    ) =>
      findStored(
        scopedVariants(
          table,
          baseIds,
          variantKeys ? { variantKey: { $in: variantKeys } } : {}
        ),
        { sort: { createdAt: 1 } }
      ),

    insertVariant: async (variant: RecordDocument): Promise<void> => {
      await getRecordsCollection().insertOne(toStoredRecord(variant), options);
    },

    deleteVariant: async (
      table: string,
      baseId: Types.ObjectId,
      variantKey: string
    ): Promise<RecordDocument | null> => {
      const variant = await getRecordsCollection().findOneAndDelete(
        scopedVariants(table, [baseId], { variantKey }),
        options
      );

      return variant && fromStoredRecord(variant);
    },

    /** Number of variants of each base record. */
    countVariantsByRecord: async (
      table: string,
      baseIds: Types.ObjectId[]
    ): Promise<Map<string, number>> => {
      if (baseIds.length === 0) return new Map();

      const counts = await getRecordsCollection()
        .aggregate<{ _id: Types.ObjectId; count: number }>(
          [
            { $match: scopedVariants(table, baseIds) },
            { $group: { _id: '$variantOf', count: { $sum: 1 } } },
          ],
          options
        )
        .toArray();

      return new Map(
        counts.map((count) => [count._id.toHexString(), count.count])
      );
    },

    /** Variant keys used in a table, with their number of records. */
    summarizeVariants: (table: string) =>
      getRecordsCollection()
        .aggregate<{
          _id: string;
          variant: RecordDocument['variant'];
          recordCount: number;
        }>(
          [
            {
              $match: {
                ...scopeFilter,
                table,
                variantOf: { $ne: null },
              },
            },
            {
              $group: {
                _id: '$variantKey',
                variant: { $first: '$variant' },
                recordCount: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
          options
        )
        .toArray(),

    /** Variants of a table with the given key. */
    findTableVariants: (table: string, variantKey: string) =>
      findStored({
        ...scopeFilter,
        table,
        variantOf: { $ne: null },
        variantKey,
      }),

    /**
     * Deletes the variants of a table with the given key.
     *
     * @returns The number of variants deleted and the bytes freed.
     */
    deleteTableVariants: async (
      table: string,
      variantKey: string
    ): Promise<{ deletedCount: number; freedBytes: number }> => {
      const variants = await getRecordsCollection()
        .find(
          { ...scopeFilter, table, variantOf: { $ne: null }, variantKey },
          { ...options, projection: { sizeBytes: 1 } }
        )
        .toArray();

      if (variants.length === 0) return { deletedCount: 0, freedBytes: 0 };

      await getRecordsCollection().deleteMany(
        {
          ...scopeFilter,
          table,
          _id: { $in: variants.map((variant) => variant._id) },
        },
        options
      );

      return {
        deletedCount: variants.length,
        freedBytes: variants.reduce(
          (total, variant) => total + (variant.sizeBytes ?? 0),
          0
        ),
      };
    },

    /** Records referencing the given records (spec §4.6). */
    findIncomingReferences: (toTable: string, toIds: Types.ObjectId[]) =>
      getReferencesCollection()
        .find({ ...scopeFilter, toTable, toId: { $in: toIds } }, options)
        .toArray(),

    /** Ids of a table that records reference, whether they exist or not. */
    findReferencedIds: (toTable: string): Promise<Types.ObjectId[]> =>
      getReferencesCollection().distinct(
        'toId',
        { ...scopeFilter, toTable },
        options
      ),

    /** Forgets the references to the given ids. */
    deleteIncomingReferences: async (
      toTable: string,
      toIds: Types.ObjectId[]
    ): Promise<void> => {
      await getReferencesCollection().deleteMany(
        { ...scopeFilter, toTable, toId: { $in: toIds } },
        options
      );
    },

    /** Replaces the references held by one record. */
    replaceOutgoingReferences: async (
      fromTable: string,
      fromId: Types.ObjectId,
      references: OutgoingReference[]
    ): Promise<void> => {
      await getReferencesCollection().deleteMany(
        { ...scopeFilter, fromTable, fromId },
        options
      );
      await insertOutgoingReferences(
        fromTable,
        references.map((reference) => ({ ...reference, fromId }))
      );
    },

    deleteOutgoingReferences: async (
      fromTable: string,
      fromIds: Types.ObjectId[]
    ): Promise<void> => {
      await getReferencesCollection().deleteMany(
        { ...scopeFilter, fromTable, fromId: { $in: fromIds } },
        options
      );
    },

    /**
     * Replaces the `unique` index values of a record. A value already held by
     * another record raises the duplicate key error of MongoDB.
     */
    replaceUniqueKeys: async (
      table: string,
      recordId: Types.ObjectId,
      keys: UniqueKeyValue[]
    ): Promise<void> => {
      const recordFilter = { ...scopeFilter, table, recordId };
      const previousKeys = await getUniqueKeysCollection()
        .find(recordFilter, options)
        .toArray();
      const toKey = (key: UniqueKeyValue) =>
        `${key.field}\0${key.locale ?? ''}\0${key.value}`;
      const previousKeySet = new Set(previousKeys.map(toKey));
      const nextKeySet = new Set(keys.map(toKey));
      const addedKeys = keys.filter((key) => !previousKeySet.has(toKey(key)));
      const removedKeys = previousKeys.filter(
        (key) => !nextKeySet.has(toKey(key))
      );

      await insertUniqueKeys(
        table,
        addedKeys.map((key) => ({ ...key, recordId }))
      );

      if (removedKeys.length) {
        await getUniqueKeysCollection().deleteMany(
          { _id: { $in: removedKeys.map((key) => key._id) } },
          options
        );
      }
    },

    /**
     * Stored `unique` value other records hold among `keys`, if any.
     *
     * Reads outside the transaction: the duplicate key error aborted it, and
     * a read in it would fail as transient, making the driver retry the whole
     * write for two minutes.
     */
    findUniqueConflict: async (
      table: string,
      keys: UniqueKeyValue[],
      recordIds: Types.ObjectId[]
    ): Promise<UniqueKeyDocument | null> =>
      keys.length === 0
        ? null
        : getUniqueKeysCollection().findOne({
            ...scopeFilter,
            table,
            recordId: { $nin: recordIds },
            $or: keys.map(({ field, locale, value }) => ({
              field,
              locale,
              value,
            })),
          }),

    deleteUniqueKeys: async (
      table: string,
      recordIds: Types.ObjectId[]
    ): Promise<void> => {
      await getUniqueKeysCollection().deleteMany(
        { ...scopeFilter, table, recordId: { $in: recordIds } },
        options
      );
    },

    /** Sets a value on the records that lack it (`setDefault` step, spec §5.5.1). */
    setMissingValue: async (
      table: string,
      path: string,
      value: unknown
    ): Promise<number> => {
      const result = await getRecordsCollection().updateMany(
        scoped(table, { [`data.${path}`]: { $exists: false } }),
        { $set: { [`data.${path}`]: value } },
        options
      );

      return result.modifiedCount;
    },

    /** Marks records valid or invalid against the current schema version. */
    markSchemaValidity: async (
      table: string,
      recordIds: Types.ObjectId[],
      schemaValid: boolean,
      schemaVersion: number
    ): Promise<void> => {
      if (recordIds.length === 0) return;

      await getRecordsCollection().updateMany(
        { ...scopeFilter, table, recordId: { $in: recordIds } },
        { $set: { schemaValid, schemaVersion } },
        options
      );
    },

    /**
     * Deletes every record of a table, its references and unique values.
     *
     * @param keepsIncomingReferences - Keeps what other records reference, for
     * a table filled again with the same ids.
     * @returns The number of base records and the bytes freed.
     */
    clearTable: async (
      table: string,
      { keepsIncomingReferences = false } = {}
    ): Promise<{ recordCount: number; freedBytes: number }> => {
      const [measure] = await getRecordsCollection()
        .aggregate<{ recordCount: number; freedBytes: number }>(
          [
            { $match: { ...scopeFilter, table } },
            {
              $group: {
                _id: null,
                recordCount: {
                  $sum: { $cond: [{ $eq: ['$variantOf', null] }, 1, 0] },
                },
                freedBytes: { $sum: '$sizeBytes' },
              },
            },
          ],
          options
        )
        .toArray();

      await getRecordsCollection().deleteMany(
        { ...scopeFilter, table },
        options
      );
      await getReferencesCollection().deleteMany(
        keepsIncomingReferences
          ? { ...scopeFilter, fromTable: table }
          : { ...scopeFilter, $or: [{ fromTable: table }, { toTable: table }] },
        options
      );
      await getUniqueKeysCollection().deleteMany(
        { ...scopeFilter, table },
        options
      );

      return {
        recordCount: measure?.recordCount ?? 0,
        freedBytes: measure?.freedBytes ?? 0,
      };
    },

    /** Transaction of this store, for the Mongoose writes of the same unit. */
    session,
  };
};

/** Data plane bound to one project and one environment. */
export type RecordStore = ReturnType<typeof createRecordOperations> & {
  /** Whether {@link RecordStore.withTransaction} undoes a failed `work`. */
  supportsTransactions: () => Promise<boolean>;
  /**
   * Runs `work` in a transaction when the server supports them (replica
   * set, Atlas); runs it as is on a standalone server.
   */
  withTransaction: <Result>(
    work: (transactionStore: RecordStore) => Promise<Result>
  ) => Promise<Result>;
};

type RecordOperations = ReturnType<typeof createRecordOperations>;

/** Tells which tables of a scope changed. */
const notifyTables = (scope: DatabaseScope, tables: Iterable<string>): void =>
  sendDatabaseUpdate({
    projectId: String(scope.projectId),
    environmentId: scope.environmentId ? String(scope.environmentId) : null,
    tables,
  });

/**
 * Reports the tables each write touches, once written. The operations that
 * change nothing a reader sees (references, unique values) are left as is.
 */
const withWriteListener = (
  operations: RecordOperations,
  onWrite: (tables: Iterable<string>) => void
): RecordOperations => {
  /** Reports `getTables(...)` after the operation, even when it failed. */
  const listen =
    <Parameters extends unknown[], Result>(
      operation: (...parameters: Parameters) => Promise<Result>,
      getTables: (...parameters: Parameters) => Iterable<string>
    ) =>
    async (...parameters: Parameters): Promise<Result> => {
      try {
        return await operation(...parameters);
      } finally {
        // `insertMany` keeps the documents written before an error
        onWrite(getTables(...parameters));
      }
    };
  const getFirstParameter = (table: string): string[] => [table];

  return {
    ...operations,
    insertRecords: listen(operations.insertRecords, (records) =>
      records.map(({ table }) => table)
    ),
    insertVariant: listen(operations.insertVariant, ({ table }) => [table]),
    replaceRecordFields: listen(
      operations.replaceRecordFields,
      getFirstParameter
    ),
    deleteRecords: listen(operations.deleteRecords, getFirstParameter),
    deleteVariant: listen(operations.deleteVariant, getFirstParameter),
    deleteTableVariants: listen(
      operations.deleteTableVariants,
      getFirstParameter
    ),
    setMissingValue: listen(operations.setMissingValue, getFirstParameter),
    markSchemaValidity: listen(
      operations.markSchemaValidity,
      getFirstParameter
    ),
    clearTable: listen(operations.clearTable, getFirstParameter),
  };
};

/**
 * Creates the data plane of one scope (spec §6.1). Built by the controllers
 * from the session; `session` joins every call to a transaction.
 *
 * @param scope - Project and environment of the session.
 * @param session - Transaction of {@link RecordStore.withTransaction}.
 * @param onWrite - Receives the tables written. Default: tells the live servers.
 */
export const createRecordStore = (
  scope: DatabaseScope,
  session?: mongo.ClientSession,
  onWrite: (tables: Iterable<string>) => void = (tables) =>
    notifyTables(scope, tables)
): RecordStore => ({
  ...withWriteListener(createRecordOperations(scope, session), onWrite),
  supportsTransactions,
  withTransaction: async (work) => {
    if (session || !(await supportsTransactions())) {
      return work(createRecordStore(scope, session, onWrite));
    }

    const transactionSession = mongoose.connection.getClient().startSession();
    // Told once committed: a reader would cache the previous records otherwise
    const writtenTables = new Set<string>();
    const collectTables = (tables: Iterable<string>): void => {
      for (const table of tables) writtenTables.add(table);
    };

    try {
      let result: Awaited<ReturnType<typeof work>> | undefined;

      await transactionSession.withTransaction(async () => {
        result = await work(
          createRecordStore(scope, transactionSession, collectTables)
        );
      });
      onWrite(writtenTables);

      return result as Awaited<ReturnType<typeof work>>;
    } finally {
      await transactionSession.endSession();
    }
  },
});
