import type {
  DatabaseJobAPI,
  DatabaseMigrationAPI,
  DatabaseTableAPI,
  DatabaseTableVersionAPI,
  RecordActorAPI,
} from '@intlayer/backend-contract/database';
import type {
  DatabaseActor,
  DatabaseJobDocument,
  DatabaseMigrationDocument,
  DatabaseRecordFailure,
  DatabaseTableDocument,
  DatabaseTableVersionDocument,
} from '@/types/database.types';

/** Wire form of an actor. */
const mapActorToAPI = (actor: DatabaseActor): RecordActorAPI => ({
  kind: actor.kind,
  id: actor.id,
});

/** Wire form of a failure (no Mongoose internals). */
const mapFailureToAPI = (failure: DatabaseRecordFailure) => ({
  ...(failure.recordId ? { recordId: failure.recordId } : {}),
  ...(failure.table ? { table: failure.table } : {}),
  ...(failure.locale ? { locale: failure.locale } : {}),
  reason: failure.reason,
});

/**
 * Maps a stored table to its API form.
 *
 * @param table - Entry of `database_tables`.
 */
export const mapDatabaseTableToAPI = (
  table: DatabaseTableDocument
): DatabaseTableAPI => ({
  name: table.name,
  ...(table.description ? { description: table.description } : {}),
  jsonSchema: table.jsonSchema,
  schemaHash: table.schemaHash,
  options: table.options as DatabaseTableAPI['options'],
  version: table.version,
  status: table.status,
  storage: table.storage,
  recordCount: Math.max(table.recordCount ?? 0, 0),
  storageBytes: Math.max(table.storageBytes ?? 0, 0),
  ...(table.lastPushedAt
    ? { lastPushedAt: table.lastPushedAt.toISOString() }
    : {}),
  ...(table.lastPushedBy
    ? { lastPushedBy: mapActorToAPI(table.lastPushedBy) }
    : {}),
  previousVersion: table.previousVersion
    ? {
        version: table.previousVersion.version,
        servedUntil: table.previousVersion.servedUntil.toISOString(),
      }
    : null,
  migrationId: table.migrationId ? table.migrationId.toHexString() : null,
  createdAt: table.createdAt.toISOString(),
  updatedAt: table.updatedAt.toISOString(),
});

/**
 * Maps a schema version to its API form.
 *
 * @param version - Entry of `database_table_versions`.
 */
export const mapDatabaseTableVersionToAPI = (
  version: DatabaseTableVersionDocument
): DatabaseTableVersionAPI => ({
  version: version.version,
  schemaHash: version.schemaHash,
  jsonSchema: version.jsonSchema,
  options: version.options as DatabaseTableVersionAPI['options'],
  createdAt: version.createdAt.toISOString(),
  ...(version.createdBy ? { createdBy: mapActorToAPI(version.createdBy) } : {}),
});

/**
 * Maps a background job to its API form.
 *
 * @param job - Entry of `database_jobs`.
 */
export const mapDatabaseJobToAPI = (
  job: DatabaseJobDocument
): DatabaseJobAPI => ({
  id: job._id.toHexString(),
  type: job.type,
  ...(job.table ? { table: job.table } : {}),
  status: job.status,
  processed: job.processed,
  total: job.total,
  ...(job.progressByLocale ? { progressByLocale: job.progressByLocale } : {}),
  failures: (job.failures ?? []).map(mapFailureToAPI),
  ...(job.report ? { report: job.report } : {}),
  createdAt: job.createdAt.toISOString(),
  updatedAt: job.updatedAt.toISOString(),
});

/**
 * Maps a schema migration to its API form.
 *
 * @param migration - Entry of `database_migrations`.
 */
export const mapDatabaseMigrationToAPI = (
  migration: DatabaseMigrationDocument
): DatabaseMigrationAPI => ({
  id: migration._id.toHexString(),
  ...(migration.migrationId ? { migrationId: migration.migrationId } : {}),
  ...(migration.description ? { description: migration.description } : {}),
  ...(migration.kind ? { kind: migration.kind } : {}),
  table: migration.table,
  fromVersion: migration.fromVersion,
  toVersion: migration.toVersion,
  status: migration.status,
  processed: migration.processed,
  total: migration.total,
  failures: (migration.failures ?? []).map(mapFailureToAPI),
  createdAt: migration.createdAt.toISOString(),
  updatedAt: migration.updatedAt.toISOString(),
});
