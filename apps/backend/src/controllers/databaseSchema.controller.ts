import type {
  ControlMigrationResult,
  GetMigrationRecordsResult,
  MigrationResult,
  DatabaseRoutes,
  DeletedCountResult,
  GetEnvironmentsOverviewResult,
  GetMigrationsResult,
  GetTableResult,
  GetTablesResult,
  GetTableVersionsResult,
  PublicTokenResult,
  PushSchemasResult,
} from '@intlayer/backend-contract/database';
import {
  type PlainObject,
  type TableDefinition,
  toCanonicalJson,
} from '@intlayer/db/core';
import { DatabaseAuthModel } from '@schemas/databaseAccess.schema';
import { DatabaseMigrationModel } from '@schemas/databaseJob.schema';
import { DatabaseTableModel } from '@schemas/databaseTable.schema';
import {
  getMigration,
  getPublicToken as findPublicToken,
  listMigrations,
  rotatePublicToken as replacePublicToken,
} from '@services/database/databaseJob.service';
import {
  controlTableMigrations,
  finishFunctionMigration,
  getFunctionMigrationRecords,
  revertMigration,
  writeFunctionMigrationRecords,
} from '@services/database/databaseMigration.service';
import {
  clearTableRecords,
  closePreviousVersion as closeTableVersion,
  deleteArchivedTable,
  getTableDocument,
  listTableDocuments,
  listTableVersions,
  pushTables,
} from '@services/database/databaseTable.service';
import { scopeFilter } from '@services/database/scopeFilter';
import type { ContractRequest } from '@utils/contract/registerContractRoutes';
import {
  type DatabaseRequestContext,
  getDatabaseRequestContext,
  handleDatabaseRequest,
} from '@utils/database/databaseRequest';
import { isEnvironmentAllowed } from '@utils/environmentAccess';
import { GenericError } from '@utils/errors';
import {
  mapDatabaseMigrationToAPI,
  mapDatabaseTableToAPI,
  mapDatabaseTableVersionToAPI,
} from '@utils/mapper/database';
import { formatResponse } from '@utils/responseData';
import type { FastifyReply } from 'fastify';
import { Types } from 'mongoose';
import type {
  DatabaseAuthDocument,
  DatabaseScope,
  DatabaseTableDocument,
} from '@/types/database.types';

/**
 * Checks the confirmation of a destructive action (spec §10.2.4 #5): the name
 * of the table, and of the environment in production.
 */
const assertDestructiveConfirmation = (
  context: DatabaseRequestContext,
  table: string,
  confirmation: { confirmTable: string; confirmEnvironment?: string }
): void => {
  if (
    confirmation.confirmTable !== table ||
    (context.isProduction &&
      confirmation.confirmEnvironment !== context.environmentName)
  ) {
    throw new GenericError('DATABASE_CONFIRMATION_MISMATCH', { table });
  }
};

/**
 * Pushed tables that change what the public token reads or what an end user
 * writes: `publicRead` and `owner` (spec §9.7, §10.2.2).
 */
const changesPublicAccess = (
  tables: TableDefinition[],
  existingTables: DatabaseTableDocument[]
): boolean => {
  const existingByName = new Map(
    existingTables.map((table) => [table.name, table])
  );

  return tables.some((table) => {
    const previousOptions = existingByName.get(table.name)?.options;

    return (
      toCanonicalJson(previousOptions?.publicRead ?? false) !==
        toCanonicalJson(table.options.publicRead ?? false) ||
      toCanonicalJson(previousOptions?.owner ?? null) !==
        toCanonicalJson(table.options.owner ?? null)
    );
  });
};

/** Whether a push changes the trusted issuers of `database.auth` (spec §9.7). */
const changesAuthIssuers = async (
  scope: DatabaseScope,
  issuers: DatabaseAuthDocument['jwt']
): Promise<boolean> => {
  const auth = await DatabaseAuthModel.findOne(scopeFilter(scope)).lean();

  return toCanonicalJson(auth?.jwt ?? []) !== toCanonicalJson(issuers);
};

/**
 * Pushes the tables of the configuration (spec §5.1). `force` and any change
 * of `publicRead`, `owner` or `database.auth` need `databaseSchema:admin`.
 */
export const pushSchemas = async (
  request: ContractRequest<DatabaseRoutes['pushSchemas']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { tables, dryRun = false, force = false } = request.body;
    const definitions = tables as TableDefinition[];

    context.assertPermission('databaseSchema:write');

    if (
      force ||
      changesPublicAccess(
        definitions,
        await listTableDocuments(context.scope)
      ) ||
      (await changesAuthIssuers(context.scope, request.body.auth?.jwt ?? []))
    ) {
      context.assertPermission('databaseSchema:admin');
    }

    const { store } = context.createOperationContext();
    const result = await pushTables({
      store,
      tables: definitions,
      dryRun,
      force,
      actor: context.actor,
      locales: context.locales,
      migrations: request.body.migrations,
      authIssuers: request.body.auth?.jwt,
    });

    reply.send(
      formatResponse<PushSchemasResult['data']>({
        data: {
          reports: result.reports,
          applied: result.applied,
          ...(result.functionMigrations?.length
            ? {
                functionMigrations: result.functionMigrations.map(
                  mapDatabaseMigrationToAPI
                ),
              }
            : {}),
        },
      })
    );
  });

/** Lists the tables of the session environment. */
export const getTables = async (
  request: ContractRequest<DatabaseRoutes['getTables']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('databaseSchema:read');

    const tables = await listTableDocuments(context.scope);

    reply.send(
      formatResponse<GetTablesResult['data']>({
        data: { tables: tables.map(mapDatabaseTableToAPI) },
      })
    );
  });

/** Gets one table. */
export const getTable = async (
  request: ContractRequest<DatabaseRoutes['getTable']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseSchema:read', { name: table });

    const document = await getTableDocument(context.scope, table);

    reply.send(
      formatResponse<GetTableResult['data']>({
        data: { table: mapDatabaseTableToAPI(document) },
      })
    );
  });

/** Lists the schema versions of a table, newest first. */
export const getTableVersions = async (
  request: ContractRequest<DatabaseRoutes['getTableVersions']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseSchema:read', { name: table });

    const versions = await listTableVersions(context.scope, table);

    reply.send(
      formatResponse<GetTableVersionsResult['data']>({
        data: { versions: versions.map(mapDatabaseTableVersionToAPI) },
      })
    );
  });

/** Stops serving version N-1 of a table (spec §5.5.2). */
export const closePreviousVersion = async (
  request: ContractRequest<DatabaseRoutes['closePreviousVersion']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseSchema:admin', { name: table });

    const document = await closeTableVersion(
      context.scope,
      table,
      request.body.version
    );

    reply.send(
      formatResponse<GetTableResult['data']>({
        data: { table: mapDatabaseTableToAPI(document) },
      })
    );
  });

/** Deletes every record of a table. */
export const truncateTable = async (
  request: ContractRequest<DatabaseRoutes['truncateTable']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseSchema:admin', { name: table });
    assertDestructiveConfirmation(context, table, request.body);
    await getTableDocument(context.scope, table);

    const { store } = context.createOperationContext();
    const deleted = await store.withTransaction((transactionStore) =>
      clearTableRecords(transactionStore, table)
    );

    reply.send(
      formatResponse<DeletedCountResult['data']>({ data: { deleted } })
    );
  });

/** Deletes an archived table and its records. */
export const deleteTable = async (
  request: ContractRequest<DatabaseRoutes['deleteTable']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table } = request.params;

    context.assertPermission('databaseSchema:admin', { name: table });
    assertDestructiveConfirmation(context, table, request.query);

    const { store } = context.createOperationContext();
    const deleted = await deleteArchivedTable(store, table);

    reply.send(
      formatResponse<DeletedCountResult['data']>({ data: { deleted } })
    );
  });

/** Lists the schema migrations of the session environment. */
export const getMigrations = async (
  request: ContractRequest<DatabaseRoutes['getMigrations']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { table, status } = request.query;

    context.assertPermission('databaseSchema:read');

    const statuses =
      status === undefined ? undefined : [status].flat().map(String);
    const migrations = await listMigrations(context.scope, {
      table,
      statuses,
    });

    reply.send(
      formatResponse<GetMigrationsResult['data']>({
        data: { migrations: migrations.map(mapDatabaseMigrationToAPI) },
      })
    );
  });

/**
 * Runs, pauses, resumes or reverts a schema migration (spec §5.5.1, §5.6).
 * The migrations of a table run together, in their file order.
 */
export const controlMigration = async (
  request: ContractRequest<DatabaseRoutes['controlMigration']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { action } = request.params;

    context.assertPermission(
      action === 'revert' ? 'databaseSchema:admin' : 'databaseSchema:write'
    );

    const storedMigration = await getMigration(
      context.scope,
      request.params.migrationId
    );
    const migration =
      action === 'revert'
        ? await revertMigration({
            scope: context.scope,
            migration: storedMigration,
            isProduction: context.isProduction,
            actor: context.actor,
          })
        : await controlTableMigrations(context.scope, storedMigration, action);

    reply.send(
      formatResponse<ControlMigrationResult['data']>({
        data: { migration: mapDatabaseMigrationToAPI(migration) },
      })
    );
  });

/** Records a function migration has not processed yet (spec §5.5.3). */
export const getMigrationRecords = async (
  request: ContractRequest<DatabaseRoutes['getMigrationRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('databaseSchema:write');

    const page = await getFunctionMigrationRecords(
      context.createOperationContext(),
      await getMigration(context.scope, request.params.migrationId),
      request.query.cursor
    );

    reply.send(
      formatResponse<GetMigrationRecordsResult['data']>({ data: page })
    );
  });

/** Writes records transformed by a function migration. */
export const writeMigrationRecords = async (
  request: ContractRequest<DatabaseRoutes['writeMigrationRecords']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('databaseSchema:write');

    const migration = await writeFunctionMigrationRecords(
      context.createOperationContext(),
      await getMigration(context.scope, request.params.migrationId),
      request.body.records as { _id: string; data: PlainObject }[]
    );

    reply.send(
      formatResponse<MigrationResult['data']>({
        data: { migration: mapDatabaseMigrationToAPI(migration) },
      })
    );
  });

/** Ends a function migration and reopens its table. */
export const finishMigration = async (
  request: ContractRequest<DatabaseRoutes['finishMigration']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('databaseSchema:write');

    const migration = await finishFunctionMigration(
      context.scope,
      await getMigration(context.scope, request.params.migrationId)
    );

    reply.send(
      formatResponse<MigrationResult['data']>({
        data: { migration: mapDatabaseMigrationToAPI(migration) },
      })
    );
  });

/** Compares the tables of every environment of the project (spec §5.6). */
export const getEnvironmentsOverview = async (
  request: ContractRequest<DatabaseRoutes['getEnvironmentsOverview']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);
    const { scope, session } = context;

    context.assertPermission('databaseSchema:read');

    const projectEnvironments = (session.project?.environments ?? []).filter(
      (environment) => !environment.isDefault
    );
    const environments = [
      {
        environmentId: null,
        name:
          session.project?.environments?.find(
            (environment) => environment.isDefault
          )?.name ?? 'production',
        isProduction: true,
      },
      ...projectEnvironments.map((environment) => ({
        environmentId: String(environment.id),
        name: environment.name,
        isProduction: false,
      })),
    ].filter((environment) =>
      isEnvironmentAllowed(session, environment.environmentId)
    );

    const environmentObjectIds = environments.map((environment) =>
      environment.environmentId
        ? new Types.ObjectId(environment.environmentId)
        : null
    );
    const [tables, pendingMigrations] = await Promise.all([
      DatabaseTableModel.find({
        projectId: scope.projectId,
        environmentId: { $in: environmentObjectIds },
      })
        .sort({ name: 1 })
        .lean<DatabaseTableDocument[]>(),
      DatabaseMigrationModel.aggregate<{
        _id: { environmentId: Types.ObjectId | null; table: string };
        count: number;
      }>([
        {
          $match: {
            projectId: scope.projectId,
            status: { $in: ['pending', 'running', 'paused'] },
          },
        },
        {
          $group: {
            _id: { environmentId: '$environmentId', table: '$table' },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);
    const pendingCount = (environmentId: string | null, table: string) =>
      pendingMigrations.find(
        (entry) =>
          (entry._id.environmentId?.toHexString() ?? null) === environmentId &&
          entry._id.table === table
      )?.count ?? 0;

    reply.send(
      formatResponse<GetEnvironmentsOverviewResult['data']>({
        data: {
          environments: environments.map((environment) => ({
            ...environment,
            tables: tables
              .filter(
                (table) =>
                  (table.environmentId?.toHexString() ?? null) ===
                  environment.environmentId
              )
              .map((table) => ({
                name: table.name,
                version: table.version,
                schemaHash: table.schemaHash,
                status: table.status,
                pendingMigrations: pendingCount(
                  environment.environmentId,
                  table.name
                ),
              })),
          })),
        },
      })
    );
  });

/** Gets the public token of the session environment (not a secret). */
export const getPublicToken = async (
  request: ContractRequest<DatabaseRoutes['getPublicToken']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('databaseSchema:read');

    const publicToken = await findPublicToken(context.scope);

    reply.send(
      formatResponse<PublicTokenResult['data']>({
        data: {
          token: publicToken?.token ?? null,
          ...(publicToken
            ? { createdAt: publicToken.updatedAt.toISOString() }
            : {}),
        },
      })
    );
  });

/** Replaces the public token of the session environment. */
export const rotatePublicToken = async (
  request: ContractRequest<DatabaseRoutes['rotatePublicToken']>,
  reply: FastifyReply
): Promise<void> =>
  handleDatabaseRequest(reply, async () => {
    const context = getDatabaseRequestContext(request);

    context.assertPermission('databaseSchema:admin');

    const publicToken = await replacePublicToken(context.scope);

    reply.send(
      formatResponse<PublicTokenResult['data']>({
        data: {
          token: publicToken.token,
          createdAt: publicToken.updatedAt.toISOString(),
        },
      })
    );
  });
