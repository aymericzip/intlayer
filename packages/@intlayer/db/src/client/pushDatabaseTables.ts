import { readBackendURL } from '@intlayer/config/client';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createBackendRequester } from '../adapters/createBackendRequester';
import { normalizeDatabaseAuth } from '../core/accessRules';
import type {
  SchemaChange,
  SchemaChangeClass,
} from '../core/classifySchemaChange';
import { hasSchemaErrors, type SchemaIssues } from '../core/schemaIssues';
import type { DatabaseConfigurationInput } from '../schema/prepareDatabaseTables';
import {
  createServerConnection,
  type ServerConnectionOptions,
} from './createDB';

/** Report of one table after a push, as the backend classifies it (spec §5.2). */
export type PushedTableReport = {
  table: string;
  classification: SchemaChangeClass;
  changes: SchemaChange[];
  /** Records failing the new schema, for an incompatible change. */
  invalidRecordCount?: number;
};

/** Options of {@link pushDatabaseTables}. */
export type PushDatabaseTablesOptions = ServerConnectionOptions & {
  /**
   * Configuration with `schemas`, `database` and the locales; its `auth`
   * gives the default backend URL and access key id.
   *
   * Default: `intlayer.config.ts` of the working directory.
   */
  configuration?: DatabaseConfigurationInput &
    Partial<Pick<IntlayerConfig, 'auth' | 'studio'>>;
  /** Report the changes without applying them. */
  dryRun?: boolean;
  /**
   * Apply incompatible changes even when records fail the new schema; they
   * are marked invalid. Needs `databaseSchema:admin`.
   */
  force?: boolean;
};

/** Result of {@link pushDatabaseTables}. */
export type PushDatabaseTablesResult = {
  /** The backend applied the push. */
  applied: boolean;
  reports: PushedTableReport[];
  /** Local errors and warnings; with an error, nothing was sent. */
  issues: SchemaIssues;
};

/**
 * Pushes the tables of `database.tables` to the backend (spec §5.1): checks
 * them locally, then `PUT /api/database/schemas` with the project access key.
 * Tables left out of the configuration are archived by the backend.
 *
 * Server only: the access key needs `databaseSchema:write`.
 *
 * @example
 * ```ts
 * import { pushDatabaseTables } from '@intlayer/db';
 *
 * const { applied, reports, issues } = await pushDatabaseTables();
 * ```
 *
 * @param options - Configuration, push mode and credentials.
 */
export const pushDatabaseTables = async ({
  configuration: givenConfiguration,
  dryRun = false,
  force = false,
  ...connectionOptions
}: PushDatabaseTablesOptions = {}): Promise<PushDatabaseTablesResult> => {
  const configuration =
    givenConfiguration ??
    (await import('@intlayer/config/node')).getConfiguration();
  // Loaded on demand: zod serialization is not needed by `createDB()`
  const { prepareDatabaseTables } =
    await import('../schema/prepareDatabaseTables');
  const { tables, issues } = await prepareDatabaseTables(configuration);

  if (hasSchemaErrors(issues)) return { applied: false, reports: [], issues };

  const authIssuers = normalizeDatabaseAuth(configuration.database?.auth);

  const requester = createBackendRequester({
    ...createServerConnection({
      ...connectionOptions,
      backendURL: connectionOptions.backendURL ?? readBackendURL(configuration),
      clientId: connectionOptions.clientId ?? configuration.auth?.clientId,
    }),
    access: 'server',
  });
  const result = await requester.send<{
    reports: PushedTableReport[];
    applied: boolean;
  }>({
    method: 'PUT',
    path: `${requester.routesPrefix}/schemas`,
    body: {
      tables,
      // Trusted end-user token issuers (spec §9.7); none without `database.auth`
      ...(authIssuers.length > 0 ? { auth: { jwt: authIssuers } } : {}),
      dryRun,
      force,
    },
  });

  return {
    applied: result?.applied ?? false,
    reports: result?.reports ?? [],
    issues,
  };
};
