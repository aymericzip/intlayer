import type {
  DatabaseJobType,
  RecordActorAPI,
} from '@intlayer/backend-contract/database';
import type { TransformStep } from '@intlayer/db/core';
import type {
  JsonSchemaNode,
  NormalizedTableOptions,
  PlainObject,
  RecordTranslations,
  RecordVariantValue,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import type { Types } from 'mongoose';

/*
 * Storage shapes of Intlayer Database (spec §6.2). The control plane
 * (`database_tables`, versions, migrations, jobs, tokens, storage counters) is
 * held by Mongoose models; the records live in `database_records`, reached
 * only through `services/database/recordStore.ts`.
 */

/**
 * Project and environment of every database operation. Always built from the
 * session, never from the request (spec §10.2.4).
 */
export type DatabaseScope = {
  organizationId: Types.ObjectId;
  projectId: Types.ObjectId;
  /** `null` for production. */
  environmentId: Types.ObjectId | null;
};

/** Who wrote a record or pushed a schema (spec §10.2.5). */
export type DatabaseActor = Omit<RecordActorAPI, 'name'>;

/** Status of a table: archived once removed from the configuration. */
export type DatabaseTableStatus = 'active' | 'archived' | 'migrating';

/** Version N-1 still served to the previous application (spec §5.5.2). */
export type DatabasePreviousVersion = {
  version: number;
  /** Hash the previous application sends (`x-intlayer-schema-hash`). */
  schemaHash?: string;
  servedUntil: Date;
  /** Steps from version N-1 to N: records not migrated yet, writes of N-1. */
  forwardSteps?: TransformStep[];
  /** Steps from N back to N-1, when {@link isInvertible}. */
  inverseSteps?: TransformStep[];
  /** Every step has an inverse: version N-1 can still be served. */
  isInvertible?: boolean;
};

/** One entry of `database_tables`. */
export type DatabaseTableDocument = {
  _id: Types.ObjectId;
  organizationId: Types.ObjectId;
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  name: string;
  description?: string;
  jsonSchema: JsonSchemaNode;
  schemaHash: string;
  version: number;
  options: NormalizedTableOptions;
  status: DatabaseTableStatus;
  storage: 'shared' | 'dedicated' | 'migrating';
  /** Base records, variants excluded. */
  recordCount: number;
  /** Bytes of every document of the table, variants included (spec §6.6). */
  storageBytes: number;
  lastPushedAt?: Date;
  lastPushedBy?: DatabaseActor;
  previousVersion?: DatabasePreviousVersion | null;
  migrationId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
};

/** One entry of `database_table_versions`. */
export type DatabaseTableVersionDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  table: string;
  version: number;
  schemaHash: string;
  jsonSchema: JsonSchemaNode;
  options: NormalizedTableOptions;
  createdBy?: DatabaseActor;
  createdAt: Date;
};

/** Failure of one record in a migration or a background job. */
export type DatabaseRecordFailure = {
  recordId?: string;
  table?: string;
  locale?: Locale;
  reason: string;
};

/** One entry of `database_migrations` (spec §5.5, §5.6). */
export type DatabaseMigrationDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  table: string;
  fromVersion: number;
  toVersion: number;
  status: 'pending' | 'running' | 'paused' | 'done' | 'failed';
  /** File name of the migration, without extension (spec §5.6). */
  migrationId?: string;
  /** `function`: run by the CLI with `up()` (spec §5.5.3). */
  kind?: 'steps' | 'function';
  description?: string;
  /** `sha256:<hex>` of the table and the steps, checked at each push. */
  checksum?: string;
  /** Declarative steps (`TransformStep` of `@intlayer/db`). */
  steps?: TransformStep[];
  /** Records failing the new schema are kept, marked invalid (`--force`). */
  force?: boolean;
  /** Last record migrated: the run resumes after it. */
  lastRecordId?: Types.ObjectId | null;
  appliedAt?: Date | null;
  createdBy?: DatabaseActor;
  processed: number;
  total: number;
  failures: DatabaseRecordFailure[];
  createdAt: Date;
  updatedAt: Date;
};

/** Status of a background job. */
export type DatabaseJobStatus =
  | 'queued'
  | 'running'
  | 'paused'
  | 'done'
  | 'failed'
  | 'cancelled';

/** What a `translate` job covers, stored so any backend instance runs it. */
export type DatabaseTranslationJobInput = {
  recordIds?: string[];
  fields?: string[];
  locales?: Locale[];
  /** Also retranslate the values written by hand and outdated ones. */
  overwriteManual: boolean;
  /** Only the records Auto-fill still has to translate. */
  pendingOnly?: boolean;
  /** Locales the requester may write, `null` when unrestricted. */
  allowedLocales: Locale[] | null;
  /** Member whose AI credits pay for the job. */
  requestedById: string;
};

/** One entry of `database_jobs`. */
export type DatabaseJobDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  type: DatabaseJobType;
  table?: string;
  status: DatabaseJobStatus;
  processed: number;
  total: number;
  progressByLocale?: Record<string, { processed: number; total: number }>;
  /** Inputs of a `translate` job. */
  input?: DatabaseTranslationJobInput;
  failures: DatabaseRecordFailure[];
  report?: Record<string, number>;
  createdBy?: DatabaseActor;
  createdAt: Date;
  updatedAt: Date;
};

/** One entry of `database_public_tokens`: one token per environment. */
export type DatabasePublicTokenDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  token: string;
  createdAt: Date;
  updatedAt: Date;
};

/** One entry of `database_auth`: trusted end-user token issuers (spec §9.7). */
export type DatabaseAuthDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  /** `database.auth.jwt` of the configuration. */
  jwt: { jwksURL: string; issuer: string; audience: string }[];
  createdAt: Date;
  updatedAt: Date;
};

/** One entry of `database_storage_usage`: bytes used by an organization. */
export type DatabaseStorageUsageDocument = {
  _id: Types.ObjectId;
  organizationId: Types.ObjectId;
  /** Bytes of the database records, variants included. */
  usedBytes: number;
  /** Bytes of the uploaded assets, counted in the same limit (spec §6.6). */
  assetsBytes?: number;
  /** Last threshold the admins were warned about: 0, 80 or 100 (%). */
  alertLevel?: number;
  /** Last reconciliation of the counters with the stored documents. */
  reconciledAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

/**
 * One entry of `database_records`: a base record, or a variant of one
 * (`variantOf` set). Translatable fields hold one value per locale; dates are
 * BSON dates.
 */
export type RecordDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  table: string;
  /** Base record of a variant, `null` for a base record. */
  variantOf: Types.ObjectId | null;
  variant?: RecordVariantValue;
  /** Name, or `sha256:<hex>` of an object variant. */
  variantKey?: string;
  data: PlainObject;
  sourceLocale: Locale;
  translations: RecordTranslations;
  /** A translation waits for Auto-fill: set by the store from `translations`. */
  hasPendingTranslations?: boolean;
  schemaVersion: number;
  schemaValid: boolean;
  /** BSON size, for the storage quota (spec §6.6). */
  sizeBytes: number;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: DatabaseActor;
  updatedBy?: DatabaseActor;
};

/** One entry of `database_references`: a record pointing at another one (spec §4.6). */
export type ReferenceDocument = {
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  fromTable: string;
  fromId: Types.ObjectId;
  field: string;
  toTable: string;
  toId: Types.ObjectId;
  onDelete: 'restrict' | 'cascade' | 'unlink';
};

/** One entry of `database_unique_keys`: a value of a `unique` index (spec §6.3). */
export type UniqueKeyDocument = {
  projectId: Types.ObjectId;
  environmentId: Types.ObjectId | null;
  table: string;
  /** Fields of the index, joined by a comma. */
  field: string;
  /** `null` for monolingual fields; the locale otherwise. */
  locale: Locale | null;
  /** Canonical JSON of the indexed values. */
  value: string;
  recordId: Types.ObjectId;
};
