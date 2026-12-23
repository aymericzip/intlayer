import {
  applyTransformSteps,
  DatabaseError,
  getAtPath,
  invertTransformSteps,
  isDatabaseError,
  isPlainObject,
  type PlainObject,
  type TransformStep,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import { DatabaseMigrationModel } from '@schemas/databaseJob.schema';
import {
  DatabaseTableModel,
  DatabaseTableVersionModel,
} from '@schemas/databaseTable.schema';
import { isRedisEnabled } from '@utils/redis/connectRedis';
import type { Types } from 'mongoose';
import type {
  DatabaseActor,
  DatabaseMigrationDocument,
  DatabaseRecordFailure,
  DatabaseScope,
  RecordDocument,
} from '@/types/database.types';
import {
  measureRecord,
  type RecordOperationContext,
  updateStoredRecord,
} from './databaseRecord.service';
import { adjustTableCounters, reserveStorage } from './databaseStorage.service';
import { enqueueDatabaseWork } from './databaseWorkQueue';
import { toRecordObjectId } from './filterToMongo';
import { getUniqueKeys, hashSourceValue } from './recordData';
import {
  createRecordStore,
  isDuplicateKeyError,
  type RecordStore,
} from './recordStore';
import { getScopeKey, scopeFilter } from './scopeFilter';
import {
  createTableContext,
  type ProjectLocales,
  reviveSchemaDates,
  type TableContext,
  toWireValue,
} from './tableContext';

/** Records migrated between two progress saves and pause checks. */
const MIGRATION_BATCH_SIZE = 500;

/** Attempts to migrate a record modified in the meantime. */
const MAX_WRITE_ATTEMPTS = 3;

/** Most failures kept on a migration. */
const MAX_MIGRATION_FAILURES = 100;

/**
 * A running migration saves its progress after each batch: past this delay,
 * the process running it stopped.
 */
const STALE_MIGRATION_DELAY_MS = 10 * 60 * 1000;

/** Tables of this process being migrated, by scope and table. */
const runningTables = new Set<string>();

/** Statuses of a migration that still has work to do. */
const UNFINISHED_STATUSES: DatabaseMigrationDocument['status'][] = [
  'pending',
  'running',
  'paused',
];

/**
 * Pauses the migrations a stopped server left running, so the CMS can resume
 * them.
 *
 * @param scope - Project and environment.
 */
export const pauseInterruptedMigrations = async (
  scope: DatabaseScope
): Promise<void> => {
  // BullMQ replays the work of a stopped process: only in-process work is lost
  if (isRedisEnabled()) return;

  const staleMigrations = await DatabaseMigrationModel.find({
    ...scopeFilter(scope),
    status: 'running',
    updatedAt: { $lt: new Date(Date.now() - STALE_MIGRATION_DELAY_MS) },
  }).lean<DatabaseMigrationDocument[]>();

  for (const migration of staleMigrations) {
    if (runningTables.has(getScopeKey(scope, migration.table))) continue;

    await DatabaseMigrationModel.updateOne(
      { _id: migration._id, status: 'running' },
      { $set: { status: 'paused' } }
    );
  }
};

/** Unfinished migrations of a table, in their file order. */
const getUnfinishedMigrations = (
  scope: DatabaseScope,
  table: string
): Promise<DatabaseMigrationDocument[]> =>
  DatabaseMigrationModel.find({
    ...scopeFilter(scope),
    table,
    status: { $in: UNFINISHED_STATUSES },
  })
    .sort({ migrationId: 1, createdAt: 1 })
    .lean<DatabaseMigrationDocument[]>();

/** Migrated content of a record, or why it failed. */
type RecordMigrationResult =
  | { record: RecordDocument; schemaValid: boolean; reason?: string }
  | { reason: string };

/** Applies the steps to one record and checks it against the new schema. */
const migrateRecord = (
  context: TableContext,
  record: RecordDocument,
  steps: TransformStep[],
  now: Date
): RecordMigrationResult => {
  try {
    const transformed = applyTransformSteps(
      {
        data: record.data,
        translations: record.translations ?? {},
        sourceLocale: record.sourceLocale,
      },
      steps,
      {
        table: context.definition.name,
        hashValue: hashSourceValue,
        now: now.toISOString(),
      }
    );
    const validation = context.validator.safeParse(
      toWireValue(transformed.data)
    );

    const { sizeBytes: _previousSizeBytes, ...previousRecord } = record;
    const migratedRecord = {
      ...previousRecord,
      data: transformed.data,
      translations: transformed.translations,
    };

    return {
      record: {
        ...migratedRecord,
        sizeBytes: measureRecord(context.definition.name, migratedRecord),
      },
      schemaValid: validation.success,
      ...(validation.success
        ? {}
        : {
            reason: validation.error.issues[0]?.message ?? 'VALIDATION_FAILED',
          }),
    };
  } catch (error) {
    return {
      reason: isDatabaseError(error) ? error.message : 'MIGRATION_FAILED',
    };
  }
};

/**
 * Whether a record passes the new schema once the steps are applied: counted
 * by the push before it accepts an incompatible change (spec §5.3).
 *
 * @param context - Table, at its new version.
 * @param record - Stored record.
 * @param steps - Pending steps of the table.
 */
export const isRecordValidAfterSteps = (
  context: TableContext,
  record: RecordDocument,
  steps: TransformStep[]
): boolean => {
  const result = migrateRecord(context, record, steps, new Date());

  return 'record' in result && result.schemaValid;
};

/**
 * Registers the `unique` values of a migrated record. When another record
 * holds one, the record is marked invalid.
 *
 * @returns Whether every value is its own.
 */
const replaceMigratedUniqueKeys = async (
  store: RecordStore,
  context: TableContext,
  recordId: Types.ObjectId,
  data: PlainObject
): Promise<boolean> => {
  if (context.uniqueIndexes.length === 0) return true;

  const table = context.definition.name;

  try {
    await store.replaceUniqueKeys(
      table,
      recordId,
      getUniqueKeys(context, data)
    );

    return true;
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;

    await store.markSchemaValidity(
      table,
      [recordId],
      false,
      context.document.version
    );

    return false;
  }
};

/**
 * Migrates one stored record. A record that cannot be is kept as it was and
 * marked invalid; one modified in the meantime is read and migrated again.
 *
 * @returns Bytes added to the table, and why the record failed.
 */
const migrateStoredRecord = async (
  store: RecordStore,
  context: TableContext,
  stored: RecordDocument,
  steps: TransformStep[]
): Promise<{ addedBytes: number; reason?: string }> => {
  const table = context.definition.name;
  const { version } = context.document;
  let record: RecordDocument | null = stored;
  let reason = 'RECORD_MODIFIED';

  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS && record; attempt += 1) {
    const result = migrateRecord(context, record, steps, new Date());

    if (!('record' in result)) {
      reason = result.reason;
      break;
    }

    const { data, translations, sizeBytes } = result.record;
    const isWritten = await store.replaceRecordFields(
      table,
      record._id,
      record.updatedAt,
      {
        data,
        translations,
        sizeBytes,
        schemaVersion: version,
        schemaValid: result.schemaValid,
      }
    );

    if (isWritten) {
      const isUnique = await replaceMigratedUniqueKeys(
        store,
        context,
        record._id,
        data
      );
      const failureReason =
        result.reason ?? (isUnique ? undefined : 'UNIQUE_CONSTRAINT_FAILED');

      return {
        addedBytes: sizeBytes - record.sizeBytes,
        ...(failureReason ? { reason: failureReason } : {}),
      };
    }

    record = await store.findRecord(table, record._id);
  }

  // Deleted in the meantime: nothing left to migrate
  if (!record) return { addedBytes: 0 };

  await store.markSchemaValidity(table, [record._id], false, version);

  return { addedBytes: 0, reason };
};

/** Reopens a table to writes once none of its migrations is left. */
const reopenTableWhenMigrated = async (
  scope: DatabaseScope,
  table: string
): Promise<void> => {
  const remaining = await DatabaseMigrationModel.countDocuments({
    ...scopeFilter(scope),
    table,
    status: { $in: UNFINISHED_STATUSES },
  });

  if (remaining > 0) return;

  await DatabaseTableModel.updateOne(
    { ...scopeFilter(scope), name: table, status: 'migrating' },
    { $set: { status: 'active', migrationId: null } }
  );
};

/** Ends the run of a table: the table accepts writes again. */
const finishTableRun = async (
  scope: DatabaseScope,
  table: string,
  migrationIds: Types.ObjectId[],
  status: 'done' | 'failed'
): Promise<void> => {
  await DatabaseMigrationModel.updateMany(
    { _id: { $in: migrationIds } },
    {
      $set: {
        status,
        ...(status === 'done' ? { appliedAt: new Date() } : {}),
      },
    }
  );
  await reopenTableWhenMigrated(scope, table);
};

/**
 * Runs the unfinished migrations of a table in one pass (spec §5.5.1): the
 * steps of every migration are chained on each record, then the record is
 * checked against the last schema only. Records are read in id order after
 * the last one migrated, so a paused or interrupted run resumes where it
 * stopped. A record that fails is kept as it was and marked invalid, as with
 * `--force`. Never throws: the outcome is stored on the migrations.
 *
 * @param scope - Project and environment.
 * @param table - Table to migrate.
 * @param locales - Locales of the project.
 */
export const runTableMigrations = async (
  scope: DatabaseScope,
  table: string,
  locales: ProjectLocales
): Promise<void> => {
  const runKey = getScopeKey(scope, table);

  if (runningTables.has(runKey)) return;

  runningTables.add(runKey);

  let migrationIds: Types.ObjectId[] = [];
  let failures: DatabaseRecordFailure[] = [];
  let processed = 0;
  let lastRecordId: Types.ObjectId | null = null;
  /** Bytes of the records migrated, not counted yet. */
  let addedBytes = 0;

  /** Stores where the run stands: it resumes from there. */
  const saveProgress = async (): Promise<void> => {
    const countedBytes = addedBytes;

    addedBytes = 0;
    await reserveStorage(scope.organizationId, countedBytes, null);
    await adjustTableCounters(scope, table, { storageBytes: countedBytes });
    await DatabaseMigrationModel.updateMany(
      { _id: { $in: migrationIds } },
      {
        $set: {
          processed,
          lastRecordId,
          failures: failures.slice(0, MAX_MIGRATION_FAILURES),
        },
      }
    );
  };

  /** Whether the run goes on: `false` once paused from the CMS. */
  const isStillRunning = async (): Promise<boolean> => {
    const result = await DatabaseMigrationModel.updateMany(
      // `pending`: resumed from the CMS while this run was still going
      { _id: { $in: migrationIds }, status: { $in: ['running', 'pending'] } },
      { $set: { status: 'running' } }
    );

    return result.matchedCount === migrationIds.length;
  };

  try {
    // Migrations written as a function run on the user's machine
    const migrations = (await getUnfinishedMigrations(scope, table)).filter(
      (migration) =>
        migration.status !== 'paused' && migration.kind !== 'function'
    );

    if (migrations.length === 0) return;

    migrationIds = migrations.map((migration) => migration._id);

    const tableDocument = await DatabaseTableModel.findOne({
      ...scopeFilter(scope),
      name: table,
    }).lean();

    if (!tableDocument) {
      await finishTableRun(scope, table, migrationIds, 'failed');
      return;
    }

    const context = createTableContext(tableDocument, locales);
    const store = createRecordStore(scope);
    const steps = migrations.flatMap((migration) => migration.steps ?? []);
    const [firstMigration] = migrations;
    // Without a new version, migrated records cannot be told from the others
    const hasNewVersion = migrations.every(
      (migration) => migration.fromVersion < tableDocument.version
    );

    failures = [...(firstMigration?.failures ?? [])];
    processed = firstMigration?.processed ?? 0;
    lastRecordId = firstMigration?.lastRecordId ?? null;

    const total = await store.countRecords(table);

    await DatabaseMigrationModel.updateMany(
      { _id: { $in: migrationIds } },
      { $set: { status: 'running', total } }
    );

    let batchCount = 0;

    for await (const record of store.iterateRecords(
      table,
      lastRecordId ? { _id: { $gt: lastRecordId } } : {}
    )) {
      // Migrated by a run that stopped before saving its progress: some steps
      // (`wrap`, `mapEnum`) must not be applied twice
      if (!hasNewVersion || record.schemaVersion < tableDocument.version) {
        const result = await migrateStoredRecord(store, context, record, steps);

        addedBytes += result.addedBytes;

        if (result.reason) {
          failures.push({
            recordId: record._id.toHexString(),
            table,
            reason: result.reason,
          });
        }
      }

      processed += 1;
      lastRecordId = record._id;
      batchCount += 1;

      if (batchCount >= MIGRATION_BATCH_SIZE) {
        batchCount = 0;
        await saveProgress();

        if (!(await isStillRunning())) return;
      }
    }

    await saveProgress();

    if (!(await isStillRunning())) return;

    await finishTableRun(scope, table, migrationIds, 'done');
  } catch (error) {
    logger.error('Database migration failed', { table, error });

    if (migrationIds.length) {
      failures.unshift({ table, reason: 'MIGRATION_FAILED' });
      await DatabaseMigrationModel.updateMany(
        { _id: { $in: migrationIds } },
        { $set: { status: 'paused' } }
      );
      await saveProgress();
    }
  } finally {
    runningTables.delete(runKey);
  }
};

/**
 * Queues the migrations of a table: any backend instance runs them, and a
 * run whose process stops resumes after the last record migrated.
 *
 * @param scope - Project and environment.
 * @param table - Table to migrate.
 */
export const startTableMigrations = (
  scope: DatabaseScope,
  table: string
): void => {
  const projectId = scope.projectId.toHexString();
  const environmentId = scope.environmentId?.toHexString() ?? null;

  void enqueueDatabaseWork(
    { kind: 'migrateTable', projectId, environmentId, table },
    { dedupeKey: `migrateTable:${getScopeKey(scope, table)}` }
  ).catch((error) =>
    logger.error('Database migration not queued', { table, error })
  );
};

/**
 * Runs, pauses or resumes the migrations of the table of a migration (spec
 * §5.5.1). The migrations of a table run together, in their file order.
 *
 * @param scope - Project and environment.
 * @param migration - Migration the action targets.
 * @param action - `run` and `resume` start the run; `pause` stops it after
 * the current batch.
 * @returns The migration after the action.
 */
export const controlTableMigrations = async (
  scope: DatabaseScope,
  migration: DatabaseMigrationDocument,
  action: 'run' | 'pause' | 'resume'
): Promise<DatabaseMigrationDocument> => {
  if (!UNFINISHED_STATUSES.includes(migration.status)) return migration;

  const filter = {
    ...scopeFilter(scope),
    table: migration.table,
    status: { $in: UNFINISHED_STATUSES },
  };

  if (action === 'pause') {
    await DatabaseMigrationModel.updateMany(filter, {
      $set: { status: 'paused' },
    });
  } else {
    await DatabaseMigrationModel.updateMany(filter, {
      $set: { status: 'pending' },
    });
    startTableMigrations(scope, migration.table);
  }

  const updated = await DatabaseMigrationModel.findById(
    migration._id
  ).lean<DatabaseMigrationDocument>();

  return updated ?? migration;
};

/** Records sent to the CLI per page of a function migration. */
const FUNCTION_MIGRATION_PAGE_SIZE = 500;

/** Refuses an action on a migration of the wrong kind or state. */
const invalidMigration = (
  migration: DatabaseMigrationDocument,
  message: string
): never => {
  throw new DatabaseError(
    'INVALID_ARGUMENTS',
    { table: migration.table, migrationId: migration.migrationId },
    message
  );
};

/** Checks a migration written as a function that is still running. */
const assertRunningFunctionMigration = (
  migration: DatabaseMigrationDocument
): void => {
  if (migration.kind !== 'function') {
    invalidMigration(migration, 'This migration runs on the backend.');
  }
  if (!UNFINISHED_STATUSES.includes(migration.status)) {
    invalidMigration(migration, 'This migration is already finished.');
  }
};

/**
 * Records a function migration has not processed yet (spec §5.5.3), in id
 * order after `cursor`, with every locale, for `intlayer db migrate`.
 *
 * @param operationContext - Store and tables of the scope.
 * @param migration - Migration written as a function.
 * @param cursor - Last record id of the previous page.
 */
export const getFunctionMigrationRecords = async (
  operationContext: RecordOperationContext,
  migration: DatabaseMigrationDocument,
  cursor?: string
): Promise<{
  records: { _id: string; data: PlainObject; sourceLocale: Locale }[];
  cursor: string | null;
}> => {
  assertRunningFunctionMigration(migration);

  const cursorId = cursor ? toRecordObjectId(cursor) : null;
  const records = (await operationContext.store.queryRecords(migration.table, {
    filter: {
      $and: [
        // Without a new version, migrated records cannot be told from the
        // others: the run goes on after the last one written
        ...(migration.fromVersion < migration.toVersion
          ? [{ schemaVersion: { $lt: migration.toVersion } }]
          : migration.lastRecordId
            ? [{ _id: { $gt: migration.lastRecordId } }]
            : []),
        ...(cursorId ? [{ _id: { $gt: cursorId } }] : []),
      ],
    },
    sort: { _id: 1 },
    limit: FUNCTION_MIGRATION_PAGE_SIZE,
  })) as RecordDocument[];
  const lastRecord = records.at(-1);

  return {
    records: records.map((record) => ({
      _id: record._id.toHexString(),
      data: toWireValue(record.data) as PlainObject,
      sourceLocale: record.sourceLocale,
    })),
    cursor:
      records.length === FUNCTION_MIGRATION_PAGE_SIZE && lastRecord
        ? lastRecord._id.toHexString()
        : null,
  };
};

/**
 * Writes the records `up()` transformed on the user's machine (spec §5.5.3).
 * Each one is checked against the new schema; one that fails keeps its
 * content, is marked invalid and listed in the report.
 *
 * @param operationContext - Store and tables of the scope.
 * @param migration - Migration written as a function.
 * @param records - Transformed records, by id.
 * @returns The migration with its progress.
 */
export const writeFunctionMigrationRecords = async (
  operationContext: RecordOperationContext,
  migration: DatabaseMigrationDocument,
  records: { _id: string; data: PlainObject }[]
): Promise<DatabaseMigrationDocument> => {
  assertRunningFunctionMigration(migration);

  const { store } = operationContext;
  const context = await operationContext.getTable(migration.table);
  const failures: DatabaseRecordFailure[] = [];
  const storedRecords = new Map(
    (
      await store.findRecords(
        migration.table,
        records.flatMap(({ _id: recordId }) => toRecordObjectId(recordId) ?? [])
      )
    ).map((record): [string, RecordDocument] => [
      record._id.toHexString(),
      record,
    ])
  );
  const lastRecordId = toRecordObjectId(records.at(-1)?._id ?? '');
  let processed = 0;

  for (const { _id: recordId, data } of records) {
    const previous = storedRecords.get(recordId.toLowerCase());

    if (!previous) continue;

    processed += 1;

    const validation = context.validator.safeParse(data);

    if (!validation.success) {
      await store.markSchemaValidity(
        migration.table,
        [previous._id],
        false,
        context.document.version
      );
      failures.push({
        recordId,
        table: migration.table,
        reason: validation.error.issues[0]?.message ?? 'VALIDATION_FAILED',
      });
      continue;
    }

    const migratedData = reviveSchemaDates(
      validation.data,
      context.definition.jsonSchema
    ) as PlainObject;
    // Translation states of the fields that still hold values per locale
    const translations = Object.fromEntries(
      Object.entries(previous.translations ?? {}).filter(([path]) =>
        isPlainObject(getAtPath(migratedData, path))
      )
    );

    try {
      const updated = await store.withTransaction((transactionStore) =>
        updateStoredRecord(
          { ...operationContext, store: transactionStore },
          context,
          previous,
          {
            data: migratedData,
            translations,
            sourceLocale: previous.sourceLocale,
          }
        )
      );

      storedRecords.set(updated._id.toHexString(), updated);
    } catch (error) {
      await store.markSchemaValidity(
        migration.table,
        [previous._id],
        false,
        context.document.version
      );
      failures.push({
        recordId,
        table: migration.table,
        reason: isDatabaseError(error) ? error.code : 'MIGRATION_FAILED',
      });
    }
  }

  const updated = await DatabaseMigrationModel.findOneAndUpdate(
    { _id: migration._id },
    {
      $set: { status: 'running' },
      ...(lastRecordId ? { $max: { lastRecordId } } : {}),
      $inc: { processed },
      $push: {
        failures: { $each: failures, $slice: MAX_MIGRATION_FAILURES },
      },
    },
    { new: true }
  ).lean<DatabaseMigrationDocument>();

  return updated ?? migration;
};

/**
 * Ends a function migration: it is applied and its table accepts writes
 * again when no other migration is left.
 *
 * @param scope - Project and environment.
 * @param migration - Migration written as a function.
 */
export const finishFunctionMigration = async (
  scope: DatabaseScope,
  migration: DatabaseMigrationDocument
): Promise<DatabaseMigrationDocument> => {
  assertRunningFunctionMigration(migration);

  const updated = await DatabaseMigrationModel.findOneAndUpdate(
    { _id: migration._id },
    { $set: { status: 'done', appliedAt: new Date() } },
    { new: true }
  ).lean<DatabaseMigrationDocument>();

  await reopenTableWhenMigrated(scope, migration.table);

  return updated ?? migration;
};

/** Inputs of {@link revertMigration}. */
export type RevertMigrationInput = {
  scope: DatabaseScope;
  migration: DatabaseMigrationDocument;
  isProduction: boolean;
  actor: DatabaseActor;
};

/**
 * Undoes an applied declarative migration (spec §5.6), to iterate outside
 * production: the table goes back to the schema it had before, as a new
 * version, and the inverse steps run over its records in the background. The
 * migration leaves the journal, so the next push applies it again.
 *
 * Refused in production, for a migration written as a function or with a
 * step that loses data, when another environment applied it, or when a later
 * migration of the table was applied after it.
 *
 * @throws DatabaseError `INVALID_ARGUMENTS` or `PERMISSION_DENIED`.
 */
export const revertMigration = async ({
  scope,
  migration,
  isProduction,
  actor,
}: RevertMigrationInput): Promise<DatabaseMigrationDocument> => {
  if (isProduction) {
    throw new DatabaseError(
      'PERMISSION_DENIED',
      { table: migration.table },
      'A migration cannot be reverted in production: write a new one.'
    );
  }
  if (migration.status !== 'done' || !migration.migrationId) {
    invalidMigration(migration, 'Only an applied migration can be reverted.');
  }
  if (migration.kind === 'function') {
    invalidMigration(
      migration,
      'A migration written as a function has no inverse.'
    );
  }

  const inverseSteps = invertTransformSteps(migration.steps ?? []);

  if (!inverseSteps) {
    return invalidMigration(
      migration,
      'One step of this migration loses data: it cannot be reverted.'
    );
  }

  const [appliedElsewhere, laterMigration] = await Promise.all([
    DatabaseMigrationModel.exists({
      projectId: scope.projectId,
      environmentId: { $ne: scope.environmentId },
      migrationId: migration.migrationId,
      status: 'done',
    }),
    DatabaseMigrationModel.exists({
      ...scopeFilter(scope),
      table: migration.table,
      migrationId: { $gt: migration.migrationId },
      status: 'done',
    }),
  ]);

  if (appliedElsewhere) {
    invalidMigration(
      migration,
      'Another environment applied this migration: write a new one instead.'
    );
  }
  if (laterMigration) {
    invalidMigration(
      migration,
      'A later migration of this table was applied: revert it first.'
    );
  }

  const [tableDocument, previousSchema] = await Promise.all([
    DatabaseTableModel.findOne({
      ...scopeFilter(scope),
      name: migration.table,
    }).lean(),
    DatabaseTableVersionModel.findOne({
      ...scopeFilter(scope),
      table: migration.table,
      version: migration.fromVersion,
    }).lean(),
  ]);

  if (!tableDocument || !previousSchema) {
    return invalidMigration(
      migration,
      'The schema the table had before this migration is not stored anymore.'
    );
  }

  const version = tableDocument.version + 1;

  await DatabaseTableVersionModel.create({
    ...scopeFilter(scope),
    table: migration.table,
    version,
    schemaHash: previousSchema.schemaHash,
    jsonSchema: previousSchema.jsonSchema,
    options: previousSchema.options,
    createdBy: actor,
  });
  await DatabaseTableModel.updateOne(
    { _id: tableDocument._id },
    {
      $set: {
        jsonSchema: previousSchema.jsonSchema,
        schemaHash: previousSchema.schemaHash,
        options: previousSchema.options,
        version,
        status: tableDocument.recordCount > 0 ? 'migrating' : 'active',
        previousVersion: null,
      },
    }
  );
  await DatabaseMigrationModel.deleteOne({ _id: migration._id });

  const revert = await DatabaseMigrationModel.create({
    ...scopeFilter(scope),
    table: migration.table,
    migrationId: `${migration.migrationId}.revert`,
    kind: 'steps',
    description: `Revert of ${migration.migrationId}`,
    steps: inverseSteps,
    force: true,
    fromVersion: tableDocument.version,
    toVersion: version,
    status: tableDocument.recordCount > 0 ? 'pending' : 'done',
    appliedAt: tableDocument.recordCount > 0 ? null : new Date(),
    total: tableDocument.recordCount,
    createdBy: actor,
  });

  if (tableDocument.recordCount > 0) {
    startTableMigrations(scope, migration.table);
  }

  return revert.toObject<DatabaseMigrationDocument>();
};
