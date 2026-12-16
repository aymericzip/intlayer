import type { Locale } from '@intlayer/types/allLocales';
import type { SchemaChangeReport } from './classifySchemaChange';
import type { OnDeleteAction } from './fieldMetadata';
import type { SortDirection, WhereInput } from './filters';
import type { PlainObject } from './paths';
import type { TableDefinition } from './tableDefinition';
import type { TransformStep } from './transformSteps';
import type { RecordTranslations, TranslationStatus } from './translations';
import type { RecordVariantChain, RecordVariantValue } from './variants';

/** Who wrote a record (spec §10.2.5). `endUser`: `id` is the token `sub`. */
export type RecordActor = {
  kind: 'user' | 'accessKey' | 'endUser' | 'autoFill' | 'migration';
  id: string;
};

/** Options of a relation loaded by `include` (spec §4.6). */
export type IncludeRelationOptions = {
  /** Fields of the related records to return. */
  select?: string[];
  /** Inverse relation on `get`: filter of the related records. */
  where?: WhereInput;
  /** Inverse relation on `get`: order of the related records. */
  orderBy?: Record<string, SortDirection>;
  /** Inverse relation on `get`: page size (default 20, at most 100). */
  limit?: number;
  /** Inverse relation: return the number of related records only. */
  count?: boolean;
  /** Relations of the related records (depth 2 at most). */
  include?: IncludeOptions;
};

/** Relations to load, by name, as declared in `database.tables.<table>.relations`. */
export type IncludeOptions = Record<string, true | IncludeRelationOptions>;

/** Options of every read. */
export type ReadOptions = {
  /** Resolve translatable fields to this locale (with fallback). */
  locale?: Locale;
  /** Locale tried after `locale`, before the default locale. */
  fallbackLocale?: Locale;
  /** Variant to serve, or a preference chain. */
  variant?: RecordVariantChain;
  /** Fields to return. */
  select?: string[];
  /** Relations to load in the same request. */
  include?: IncludeOptions;
  /** Return the translation status of each translatable field. */
  withTranslationStatus?: boolean;
};

/** Query of {@link DataAdapter.queryRecords}. */
export type RecordQuery = ReadOptions & {
  where?: WhereInput;
  orderBy?: Record<string, SortDirection>;
  /** Page size (default 20, at most 100). */
  limit?: number;
  /** Cursor of the next page, from a previous {@link RecordPage}. */
  cursor?: string;
};

/** Records loaded by one relation of `include`. */
export type IncludedRelation =
  | { kind: 'one'; record: StoredRecord | null }
  | { kind: 'many'; records: StoredRecord[] }
  | { kind: 'page'; records: StoredRecord[]; cursor: string | null }
  | { kind: 'count'; count: number };

/**
 * A record as read through an adapter. Dates are `Date` instances; ids are
 * strings whatever the storage.
 */
export type StoredRecord = {
  _id: string;
  table: string;
  /**
   * Content. A translatable field holds a string when the read had a
   * `locale`, a value per locale otherwise.
   */
  data: PlainObject;
  sourceLocale: Locale;
  /** Translation states, returned on reads without locale. */
  translations?: RecordTranslations;
  /** Status of each translatable field in the requested locale. */
  translationStatuses?: Record<string, TranslationStatus | 'missing'>;
  /** Variant served, `null` for the base record. */
  variant?: RecordVariantValue | null;
  schemaVersion: number;
  schemaValid: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: RecordActor;
  updatedBy?: RecordActor;
  /** Relations loaded by `include`, by relation name. */
  included?: Record<string, IncludedRelation>;
};

/** Page of {@link DataAdapter.queryRecords}. */
export type RecordPage = {
  records: StoredRecord[];
  /** Cursor of the next page, `null` on the last one. */
  cursor: string | null;
};

/** Options of every write. */
export type WriteOptions = {
  /** Locale of the translatable values written as strings. */
  locale?: Locale;
};

/** Options of an update. */
export type UpdateOptions = WriteOptions & {
  /** Refuse the update (412 `RECORD_MODIFIED`) when the record changed since. */
  expectedUpdatedAt?: Date | string;
};

/** Prefix of the id placeholder of an insertion of the same batch. */
export const BATCH_INSERT_REFERENCE_PREFIX = 'intlayer:insert:';

/** One write of {@link DataAdapter.runBatch}. */
export type BatchOperation =
  | {
      type: 'insert';
      table: string;
      /** Referenced by other operations as `intlayer:insert:<operationId>`. */
      operationId: string;
      data: PlainObject;
      options?: WriteOptions;
    }
  | {
      type: 'update';
      table: string;
      recordId: string;
      patch: PlainObject;
      options?: UpdateOptions;
    }
  | { type: 'delete'; table: string; recordId: string };

/** Result of one operation of a batch, in the same order. */
export type BatchOperationResult =
  | { type: 'insert'; id: string }
  | { type: 'update'; record: StoredRecord }
  | { type: 'delete'; deleted: number };

/** Result of {@link DataAdapter.runBatch}. */
export type BatchResult = { results: BatchOperationResult[] };

/** A variant of a record, with the fields it overrides only. */
export type StoredVariant = {
  variant: RecordVariantValue;
  /** Name, or `sha256:<hex>` of an object variant. */
  variantKey: string;
  data: PlainObject;
  translations?: RecordTranslations;
  createdAt: Date;
  updatedAt: Date;
};

/** What an adapter supports, compared with the configuration at push time. */
export type AdapterCapabilities = {
  transactions: boolean;
  uniqueConstraints: boolean;
  localeCollation: boolean;
  maxRecordBytes: number;
  /** `native`: foreign keys of the database (SQL). `emulated`: reference index kept by the adapter. */
  foreignKeys: 'native' | 'emulated';
  /** `automatic`: the adapter applies schema changes. `generated-sql`: it produces a script. */
  schemaMigrations: 'automatic' | 'generated-sql';
};

/**
 * Data operations, implemented by every adapter, HTTP included (spec §6.1).
 * Created by arrow functions returning an object, never by classes.
 */
export type DataAdapter = {
  readonly name: string;
  readonly capabilities: AdapterCapabilities;
  getRecord: (
    table: string,
    recordId: string,
    options: ReadOptions
  ) => Promise<StoredRecord | null>;
  queryRecords: (table: string, query: RecordQuery) => Promise<RecordPage>;
  insertRecords: (
    table: string,
    records: PlainObject[],
    options: WriteOptions
  ) => Promise<string[]>;
  updateRecord: (
    table: string,
    recordId: string,
    patch: PlainObject,
    options: UpdateOptions
  ) => Promise<StoredRecord>;
  deleteRecords: (table: string, recordIds: string[]) => Promise<number>;
  runBatch: (operations: BatchOperation[]) => Promise<BatchResult>;
  listVariants: (table: string, recordId: string) => Promise<StoredVariant[]>;
  upsertVariant: (
    table: string,
    recordId: string,
    variant: RecordVariantValue,
    data: PlainObject,
    options: WriteOptions
  ) => Promise<StoredVariant>;
  deleteVariant: (
    table: string,
    recordId: string,
    variant: RecordVariantValue
  ) => Promise<boolean>;
  promoteVariant: (
    table: string,
    recordId: string,
    variant: RecordVariantValue
  ) => Promise<StoredRecord>;
};

/** A compiled migration: declarative steps between two schema versions. */
export type CompiledMigration = {
  migrationId: string;
  fromVersion: number;
  toVersion: number;
  steps: TransformStep[];
};

/** Progress of one batch of a migration. */
export type MigrationBatchResult = {
  processed: number;
  failed: { recordId: string; reason: string }[];
  /** No record left at the source version. */
  done: boolean;
};

/** Locale of a field of a record (or of one of its variants) to translate. */
export type TranslationReference = {
  table: string;
  recordId: string;
  /** Variant key, `null` for the base record. */
  variantKey: string | null;
  field: string;
  locale: Locale;
};

/** A record referencing another one (spec §4.6). */
export type IncomingReference = {
  fromTable: string;
  fromId: string;
  field: string;
  toTable: string;
  toId: string;
  onDelete: OnDeleteAction;
};

/** Size of a table, for the storage quota (spec §6.6). */
export type StorageMeasure = {
  recordCount: number;
  storageBytes: number;
};

/** Storage operations, for adapters that access a database directly. */
export type StorageAdapter = DataAdapter & {
  applySchema: (
    definition: TableDefinition,
    previous: TableDefinition | null
  ) => Promise<SchemaChangeReport>;
  countInvalidRecords: (definition: TableDefinition) => Promise<number>;
  migrateBatch: (
    definition: TableDefinition,
    migration: CompiledMigration,
    batchSize: number
  ) => Promise<MigrationBatchResult>;
  /** Writes only if `expectedSourceHash` still matches (concurrency with Auto-fill, §7.5). */
  writeTranslation: (
    reference: TranslationReference,
    value: string,
    expectedSourceHash: string
  ) => Promise<boolean>;
  /** Incoming references to these records: `onDelete` and inverse relations. */
  findIncomingReferences: (
    table: string,
    recordIds: string[]
  ) => Promise<IncomingReference[]>;
  measureStorage: (table: string) => Promise<StorageMeasure>;
  truncateTable: (table: string) => Promise<void>;
  dropTable: (table: string) => Promise<void>;
  withTransaction: <Result>(
    work: (transaction: StorageAdapter) => Promise<Result>
  ) => Promise<Result>;
};
