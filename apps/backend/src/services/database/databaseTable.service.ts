import { sendDatabaseUpdate } from '@controllers/eventListener.controller';
import {
  type PushedMigrationAPI,
  RESERVED_TABLE_NAMES,
  type SchemaChangeReportAPI,
} from '@intlayer/backend-contract/database';
import {
  classifySchemaChange,
  DatabaseError,
  type DatabaseTableDeclaration,
  hasSchemaErrors,
  type NormalizedTableOptions,
  type SchemaIssues,
  type TableDefinition,
  invertTransformSteps,
  type TransformStep,
  validateDatabaseDeclarations,
} from '@intlayer/db/core';
import type { DatabaseTableConfig } from '@intlayer/types/config';
import { DatabaseAuthModel } from '@schemas/databaseAccess.schema';
import { DatabaseMigrationModel } from '@schemas/databaseJob.schema';
import {
  DatabaseTableModel,
  DatabaseTableVersionModel,
} from '@schemas/databaseTable.schema';
import { GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type {
  DatabaseActor,
  DatabaseAuthDocument,
  DatabaseMigrationDocument,
  DatabasePreviousVersion,
  DatabaseScope,
  DatabaseTableDocument,
} from '@/types/database.types';
import {
  isRecordValidAfterSteps,
  startTableMigrations,
} from './databaseMigration.service';
import { reserveStorage } from './databaseStorage.service';
import { toRecordObjectId } from './filterToMongo';
import { getUniqueKeys } from './recordData';
import type { RecordStore, UniqueKeyEntry } from './recordStore';
import { scopeFilter } from './scopeFilter';
import {
  createTableContext,
  type ProjectLocales,
  type TableContext,
  toTableDefinition,
  toWireValue,
} from './tableContext';

/** Raises `TABLE_NOT_FOUND`. */
const tableNotFound = (table: string): never => {
  throw new DatabaseError(
    'TABLE_NOT_FOUND',
    { table },
    `Table "${table}" does not exist in this environment.`
  );
};

/**
 * Tables of a scope, active and archived, by name.
 *
 * @param scope - Project and environment.
 */
export const listTableDocuments = (
  scope: DatabaseScope
): Promise<DatabaseTableDocument[]> =>
  DatabaseTableModel.find(scopeFilter(scope))
    .sort({ name: 1 })
    .lean<DatabaseTableDocument[]>();

/**
 * One table of a scope.
 *
 * @throws DatabaseError `TABLE_NOT_FOUND`.
 */
export const getTableDocument = async (
  scope: DatabaseScope,
  table: string
): Promise<DatabaseTableDocument> => {
  const document = await DatabaseTableModel.findOne({
    ...scopeFilter(scope),
    name: table,
  }).lean<DatabaseTableDocument>();

  return document ?? tableNotFound(table);
};

/**
 * Loads the tables of a scope on demand, once per request.
 *
 * @param scope - Project and environment.
 * @param locales - Locales of the project.
 */
export const createTableResolver = (
  scope: DatabaseScope,
  locales: ProjectLocales
): ((table: string) => Promise<TableContext>) => {
  const contexts = new Map<string, Promise<TableContext>>();

  return (table) => {
    const cachedContext = contexts.get(table);

    if (cachedContext) return cachedContext;

    const context = getTableDocument(scope, table).then((document) =>
      createTableContext(document, locales)
    );

    contexts.set(table, context);
    context.catch(() => contexts.delete(table));

    return context;
  };
};

/**
 * Schema versions of a table, newest first.
 *
 * @throws DatabaseError `TABLE_NOT_FOUND`.
 */
export const listTableVersions = async (
  scope: DatabaseScope,
  table: string
) => {
  await getTableDocument(scope, table);

  return DatabaseTableVersionModel.find({ ...scopeFilter(scope), table })
    .sort({ version: -1 })
    .lean();
};

/** Configuration form of normalized options, as the push checks read it. */
const toTableConfig = (
  options: NormalizedTableOptions
): DatabaseTableConfig => {
  const { indexes, variants, publicRead, owner, ...rest } = options;

  return {
    ...rest,
    indexes,
    publicRead,
    ...(owner ? { owner } : {}),
    variants: variants.enabled
      ? {
          ...(variants.names ? { names: variants.names } : {}),
          objects: variants.objects,
        }
      : false,
  };
};

/** Issues of the pushed tables (spec §4.2, §4.6, §6.4). */
const validatePushedTables = (
  tables: TableDefinition[],
  localeCount: number,
  hasAuth: boolean
): SchemaIssues => {
  const reservedNames = new Set<string>(RESERVED_TABLE_NAMES);
  const seenNames = new Set<string>();
  const issues: SchemaIssues = [];

  for (const table of tables) {
    if (reservedNames.has(table.name)) {
      issues.push({
        severity: 'error',
        code: 'INVALID_TABLE_NAME',
        table: table.name,
        message: `"${table.name}" is reserved by the database routes.`,
      });
    }
    if (seenNames.has(table.name)) {
      issues.push({
        severity: 'error',
        code: 'INVALID_TABLE_NAME',
        table: table.name,
        message: `Table "${table.name}" is pushed twice.`,
      });
    }
    seenNames.add(table.name);
  }

  const declarations: DatabaseTableDeclaration[] = tables.map((table) => ({
    name: table.name,
    jsonSchema: table.jsonSchema,
    config: toTableConfig(table.options),
  }));

  return [
    ...issues,
    ...validateDatabaseDeclarations(declarations, {
      localeCount,
      hasAuth,
    }),
  ];
};

/** Records of a table failing a schema, counted before an incompatible change. */
const findInvalidRecordIds = async (
  store: RecordStore,
  context: TableContext,
  steps: TransformStep[] = []
): Promise<Types.ObjectId[]> => {
  const invalidIds: Types.ObjectId[] = [];

  for await (const record of store.iterateRecords(context.definition.name)) {
    const isValid = steps.length
      ? isRecordValidAfterSteps(context, record, steps)
      : context.validator.safeParse(toWireValue(record.data)).success;

    if (!isValid) invalidIds.push(record._id);
  }

  return invalidIds;
};

/** Reads the `unique` values of a table, page by page. */
const iterateUniqueKeys = async function* (
  store: RecordStore,
  context: TableContext
): AsyncGenerator<UniqueKeyEntry[]> {
  for await (const record of store.iterateRecords(context.definition.name)) {
    yield getUniqueKeys(context, record.data).map((key) => ({
      ...key,
      recordId: record._id,
    }));
  }
};

/** Records whose `unique` value is the one of an earlier record. */
const findDuplicateRecordIds = async (
  store: RecordStore,
  context: TableContext
): Promise<Types.ObjectId[]> => {
  const heldValues = new Set<string>();
  const duplicateIds: Types.ObjectId[] = [];

  for await (const keys of iterateUniqueKeys(store, context)) {
    const values = keys.map(
      ({ field, locale, value }) => `${field}\0${locale ?? ''}\0${value}`
    );
    const [firstKey] = keys;

    if (firstKey && values.some((value) => heldValues.has(value))) {
      duplicateIds.push(firstKey.recordId);
    }
    for (const value of values) heldValues.add(value);
  }

  return duplicateIds;
};

/** Values of `unique` indexes written at once. */
const UNIQUE_KEY_BATCH_SIZE = 500;

/**
 * Registers the values of the records stored before a `unique` index. The
 * first record holding a value keeps it.
 */
const registerUniqueKeys = async (
  store: RecordStore,
  context: TableContext
): Promise<void> => {
  let entries: UniqueKeyEntry[] = [];

  for await (const keys of iterateUniqueKeys(store, context)) {
    entries.push(...keys);

    if (entries.length >= UNIQUE_KEY_BATCH_SIZE) {
      await store.insertMissingUniqueKeys(context.definition.name, entries);
      entries = [];
    }
  }

  await store.insertMissingUniqueKeys(context.definition.name, entries);
};

/**
 * Checks the pushed migrations against the journal of the environment (spec
 * §5.6): an applied migration cannot change, and a migration targets a pushed
 * table.
 *
 * @returns Issues, and the migrations not applied yet, by table.
 */
const planMigrations = async (
  scope: DatabaseScope,
  migrations: PushedMigrationAPI[],
  tableNames: Set<string>
): Promise<{
  issues: SchemaIssues;
  pendingByTable: Map<string, PushedMigrationAPI[]>;
}> => {
  const journal = migrations.length
    ? await DatabaseMigrationModel.find({
        ...scopeFilter(scope),
        migrationId: { $in: migrations.map((migration) => migration.id) },
      }).lean<DatabaseMigrationDocument[]>()
    : [];
  const journalById = new Map(
    journal.map((entry) => [entry.migrationId, entry])
  );
  const issues: SchemaIssues = [];
  const pendingByTable = new Map<string, PushedMigrationAPI[]>();

  for (const migration of [...migrations].sort((left, right) =>
    left.id.localeCompare(right.id)
  )) {
    const entry = journalById.get(migration.id);

    if (entry) {
      if (entry.checksum && entry.checksum !== migration.checksum) {
        issues.push({
          severity: 'error',
          code: 'MIGRATION_MODIFIED',
          table: migration.table,
          path: migration.id,
          message: `Migration "${migration.id}" changed after it was applied in this environment: create a new migration instead.`,
        });
      }
      continue;
    }
    if (!tableNames.has(migration.table)) {
      issues.push({
        severity: 'error',
        code: 'MIGRATION_UNKNOWN_TABLE',
        table: migration.table,
        path: migration.id,
        message: `Migration "${migration.id}" targets "${migration.table}", which is not pushed.`,
      });
      continue;
    }

    pendingByTable.set(migration.table, [
      ...(pendingByTable.get(migration.table) ?? []),
      migration,
    ]);
  }

  for (const [table, pending] of pendingByTable) {
    const kinds = new Set(
      pending.map((migration) => migration.kind ?? 'steps')
    );

    if (kinds.size > 1) {
      issues.push({
        severity: 'error',
        code: 'MIGRATION_MIXED',
        table,
        message: `Table "${table}" has pending migrations with steps and with a function: push them in two steps, in file order.`,
      });
    }
  }

  return { issues, pendingByTable };
};

/** Days version N-1 stays served after a push (spec §5.5.2). */
const PREVIOUS_VERSION_SERVED_DAYS = 7;

/**
 * Version N-1 a push keeps serving to the application not deployed yet (spec
 * §5.5.2): readable in its shape when every step has an inverse. An
 * incompatible change forced without steps cannot be served (`409`).
 *
 * @returns The version to store, `undefined` to keep the current one.
 */
const getPreviousVersion = (
  existing: DatabaseTableDocument,
  isNewVersion: boolean,
  classification: string,
  forwardSteps: TransformStep[]
): DatabasePreviousVersion | undefined => {
  if (!isNewVersion) return undefined;

  const inverseSteps = invertTransformSteps(forwardSteps);
  const isInvertible =
    inverseSteps !== null &&
    (classification !== 'incompatible' || forwardSteps.length > 0);

  return {
    version: existing.version,
    schemaHash: existing.schemaHash,
    servedUntil: new Date(
      Date.now() + PREVIOUS_VERSION_SERVED_DAYS * 24 * 60 * 60 * 1000
    ),
    forwardSteps,
    inverseSteps: inverseSteps ?? [],
    isInvertible,
  };
};

/** Inputs of {@link pushTables}. */
export type PushTablesInput = {
  store: RecordStore;
  tables: TableDefinition[];
  /** Report only. */
  dryRun: boolean;
  /** Apply incompatible changes even when records fail the new schema. */
  force: boolean;
  actor: DatabaseActor;
  locales: ProjectLocales;
  /** Declarative migrations of the configuration, applied once per environment. */
  migrations?: PushedMigrationAPI[];
  /** Trusted end-user token issuers (`database.auth.jwt`, spec §9.7). */
  authIssuers?: DatabaseAuthDocument['jwt'];
};

/**
 * Pushes the tables of the configuration (spec §5.1): classifies each change
 * (§5.2), counts the records an incompatible change breaks, then applies
 * everything or nothing. A table missing from the push is archived.
 *
 * @returns One report per table, and whether the push was applied.
 * @throws GenericError `DATABASE_SCHEMA_INVALID` with the issues.
 */
export const pushTables = async ({
  store,
  tables,
  dryRun,
  force,
  actor,
  locales,
  migrations = [],
  authIssuers = [],
}: PushTablesInput): Promise<{
  reports: SchemaChangeReportAPI[];
  applied: boolean;
  issues: SchemaIssues;
  /** Migrations written as a function, for the CLI to run now. */
  functionMigrations?: DatabaseMigrationDocument[];
}> => {
  const { scope } = store;
  const issues = validatePushedTables(
    tables,
    locales.locales.length,
    authIssuers.length > 0
  );

  if (hasSchemaErrors(issues)) {
    throw new GenericError('DATABASE_SCHEMA_INVALID', {
      issues: issues.filter((issue) => issue.severity === 'error'),
    });
  }

  const existingTables = await listTableDocuments(scope);
  const existingByName = new Map(
    existingTables.map((table) => [table.name, table])
  );
  const pushedNames = new Set(tables.map((table) => table.name));
  const migrationPlan = await planMigrations(scope, migrations, pushedNames);
  const migratingIssues: SchemaIssues = tables.flatMap((table) =>
    existingByName.get(table.name)?.status === 'migrating' && !force
      ? [
          {
            severity: 'error' as const,
            code: 'TABLE_MIGRATING' as const,
            table: table.name,
            message: `Table "${table.name}" is being migrated: resume or finish its migration in the CMS, or push with --force.`,
          },
        ]
      : []
  );
  const blockingIssues = [...migrationPlan.issues, ...migratingIssues];

  if (hasSchemaErrors(blockingIssues)) {
    throw new GenericError('DATABASE_SCHEMA_INVALID', {
      issues: blockingIssues,
    });
  }

  const plans = await Promise.all(
    tables.map(async (table) => {
      const existing = existingByName.get(table.name);
      const report = classifySchemaChange(
        existing ? toTableDefinition(existing) : null,
        table
      );
      const pendingMigrations =
        migrationPlan.pendingByTable.get(table.name) ?? [];
      const pendingSteps = pendingMigrations.flatMap(
        (migration) => migration.steps as TransformStep[]
      );
      // A function runs on the user's machine: its records are checked as
      // the CLI writes them back
      const hasFunctionMigration = pendingMigrations.some(
        (migration) => migration.kind === 'function'
      );
      const context =
        existing &&
        createTableContext(
          { ...existing, ...table, jsonSchema: table.jsonSchema },
          locales
        );
      const addsUniqueIndex = report.changes.some(
        (change) => change.kind === 'uniqueIndexAdded'
      );
      const failingRecordIds =
        context &&
        !hasFunctionMigration &&
        (report.classification === 'incompatible' || pendingSteps.length > 0)
          ? await findInvalidRecordIds(store, context, pendingSteps)
          : [];
      // A migration checks the values itself, once transformed
      const duplicateRecordIds =
        context && addsUniqueIndex && pendingMigrations.length === 0
          ? await findDuplicateRecordIds(store, context)
          : [];
      const invalidRecordIds = [
        ...new Map(
          [...failingRecordIds, ...duplicateRecordIds].map((recordId) => [
            recordId.toHexString(),
            recordId,
          ])
        ).values(),
      ];

      return {
        table,
        existing,
        report,
        invalidRecordIds,
        pendingMigrations,
        uniqueIndexContext: addsUniqueIndex ? context : undefined,
      };
    })
  );
  const archivedTables = existingTables.filter(
    (table) => table.status !== 'archived' && !pushedNames.has(table.name)
  );

  const reports: SchemaChangeReportAPI[] = [
    ...plans.map(({ report, invalidRecordIds }) => ({
      table: report.table,
      classification: report.classification,
      changes: report.changes,
      ...(report.classification === 'incompatible'
        ? { invalidRecordCount: invalidRecordIds.length }
        : {}),
    })),
    ...archivedTables.map((table) => ({
      table: table.name,
      classification: 'archived' as const,
      changes: [],
    })),
  ];
  const isBlocked = plans.some(
    ({ invalidRecordIds }) => invalidRecordIds.length > 0 && !force
  );

  if (dryRun || isBlocked) return { reports, applied: false, issues };

  const migratedTables: string[] = [];
  const functionMigrationIds: Types.ObjectId[] = [];

  for (const {
    table,
    existing,
    report,
    invalidRecordIds,
    pendingMigrations,
    uniqueIndexContext,
  } of plans) {
    const isNewVersion = !existing || existing.schemaHash !== table.schemaHash;
    const version = existing ? existing.version + (isNewVersion ? 1 : 0) : 1;
    // An empty table is created at the last version: nothing to migrate
    const runsMigrations =
      pendingMigrations.length > 0 && (existing?.recordCount ?? 0) > 0;

    const isFunctionMigration = pendingMigrations.some(
      (migration) => migration.kind === 'function'
    );

    if (pendingMigrations.length > 0) {
      const createdMigrations = await DatabaseMigrationModel.insertMany(
        pendingMigrations.map((migration) => ({
          ...scopeFilter(scope),
          table: table.name,
          migrationId: migration.id,
          ...(migration.description
            ? { description: migration.description }
            : {}),
          kind: migration.kind ?? 'steps',
          checksum: migration.checksum,
          steps: migration.steps,
          force,
          fromVersion: existing?.version ?? version,
          toVersion: version,
          status: runsMigrations ? 'pending' : 'done',
          appliedAt: runsMigrations ? null : new Date(),
          total: existing?.recordCount ?? 0,
          createdBy: actor,
        }))
      );

      if (runsMigrations && isFunctionMigration) {
        functionMigrationIds.push(
          ...createdMigrations.map((migration) => migration._id)
        );
      }
    }

    if (runsMigrations && !isFunctionMigration) {
      migratedTables.push(table.name);
    }

    const previousVersion = existing
      ? getPreviousVersion(
          existing,
          isNewVersion,
          // A function has no inverse: version N-1 cannot be served
          isFunctionMigration ? 'incompatible' : report.classification,
          [
            ...report.generatedSteps,
            ...(isFunctionMigration
              ? []
              : pendingMigrations.flatMap(
                  (migration) => migration.steps as TransformStep[]
                )),
          ]
        )
      : undefined;

    if (
      existing &&
      report.classification === 'unchanged' &&
      existing.status === 'active' &&
      !runsMigrations
    ) {
      continue;
    }

    await DatabaseTableModel.updateOne(
      { ...scopeFilter(scope), name: table.name },
      {
        $set: {
          organizationId: scope.organizationId,
          jsonSchema: table.jsonSchema,
          schemaHash: table.schemaHash,
          options: table.options,
          version,
          // Writes wait for the migration (spec §5.5.3)
          status: runsMigrations ? 'migrating' : 'active',
          lastPushedAt: new Date(),
          lastPushedBy: actor,
          ...(previousVersion !== undefined ? { previousVersion } : {}),
          ...(table.description ? { description: table.description } : {}),
        },
        ...(table.description ? {} : { $unset: { description: 1 } }),
        $setOnInsert: {
          storage: 'shared',
          recordCount: 0,
          storageBytes: 0,
        },
      },
      { upsert: true }
    );

    if (isNewVersion) {
      await DatabaseTableVersionModel.create({
        ...scopeFilter(scope),
        table: table.name,
        version,
        schemaHash: table.schemaHash,
        jsonSchema: table.jsonSchema,
        options: table.options,
        createdBy: actor,
      });
    }

    for (const step of report.generatedSteps) {
      if (step.type === 'setDefault') {
        await store.setMissingValue(table.name, step.field, step.value);
      }
    }

    // The migration checks every record itself, once transformed
    if (!runsMigrations) {
      if (uniqueIndexContext) {
        await registerUniqueKeys(store, uniqueIndexContext);
      }
      await store.markSchemaValidity(
        table.name,
        invalidRecordIds,
        false,
        version
      );
    }
  }

  // Replaced at each push: removing `database.auth` revokes end-user access
  await DatabaseAuthModel.updateOne(
    scopeFilter(scope),
    { $set: { jwt: authIssuers } },
    { upsert: true }
  );

  for (const tableName of migratedTables) {
    startTableMigrations(scope, tableName);
  }

  if (archivedTables.length) {
    await DatabaseTableModel.updateMany(
      {
        ...scopeFilter(scope),
        name: { $in: archivedTables.map((table) => table.name) },
      },
      {
        $set: {
          status: 'archived',
          lastPushedAt: new Date(),
          lastPushedBy: actor,
        },
      }
    );
  }

  // `publicRead` may have changed too: the cached reads are dropped
  sendDatabaseUpdate({
    projectId: String(scope.projectId),
    environmentId: scope.environmentId ? String(scope.environmentId) : null,
    tables: [...tables, ...archivedTables].map(({ name }) => name),
  });

  const functionMigrations = functionMigrationIds.length
    ? await DatabaseMigrationModel.find({
        _id: { $in: functionMigrationIds },
      })
        .sort({ migrationId: 1 })
        .lean<DatabaseMigrationDocument[]>()
    : [];

  return { reports, applied: true, issues, functionMigrations };
};

/**
 * Deletes every record of a table and frees its storage.
 *
 * @param options - Options of `RecordStore.clearTable`.
 * @returns The number of base records deleted.
 */
export const clearTableRecords = async (
  store: RecordStore,
  table: string,
  options?: Parameters<RecordStore['clearTable']>[1]
): Promise<number> => {
  const { recordCount, freedBytes } = await store.clearTable(table, options);

  await reserveStorage(
    store.scope.organizationId,
    -freedBytes,
    null,
    store.session
  );
  await DatabaseTableModel.updateOne(
    { ...scopeFilter(store.scope), name: table },
    { $set: { recordCount: 0, storageBytes: 0 } },
    { session: store.session }
  );

  return recordCount;
};

/**
 * Deletes an archived table, its records, versions and migrations.
 *
 * @returns The number of base records deleted.
 * @throws GenericError `TABLE_NOT_ARCHIVED` for a table still configured.
 */
export const deleteArchivedTable = async (
  store: RecordStore,
  table: string
): Promise<number> => {
  const document = await getTableDocument(store.scope, table);

  if (document.status !== 'archived') {
    throw new GenericError('TABLE_NOT_ARCHIVED', { table });
  }

  const deletedCount = await clearTableRecords(store, table);
  const filter = { ...scopeFilter(store.scope), table };

  await DatabaseTableVersionModel.deleteMany(filter);
  await DatabaseMigrationModel.deleteMany(filter);
  await DatabaseTableModel.deleteOne({ _id: document._id });

  return deletedCount;
};

/**
 * Stops serving version N-1 of a table (spec §5.5.2).
 *
 * @throws DatabaseError `INVALID_ARGUMENTS` when it is not the version served.
 */
export const closePreviousVersion = async (
  scope: DatabaseScope,
  table: string,
  version: number
): Promise<DatabaseTableDocument> => {
  const document = await getTableDocument(scope, table);

  if (document.previousVersion?.version !== version) {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { table, version },
      `Version ${version} of "${table}" is not served anymore.`
    );
  }

  await DatabaseTableModel.updateOne(
    { _id: document._id },
    { $set: { previousVersion: null } }
  );

  return { ...document, previousVersion: null };
};

/** Validates a migration id of the URL. */
export const parseMigrationId = (migrationId: string): Types.ObjectId | null =>
  toRecordObjectId(migrationId);
