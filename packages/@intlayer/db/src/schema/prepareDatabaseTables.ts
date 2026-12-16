import type {
  ConfigSchema,
  DatabaseJwtConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import type { ZodType } from 'zod';
import { normalizeDatabaseAuth } from '../core/accessRules';
import type { SchemaIssue, SchemaIssues } from '../core/schemaIssues';
import {
  normalizeTableOptions,
  type TableDefinition,
} from '../core/tableDefinition';
import { validateDatabaseAuth } from '../core/validateAccessRules';
import {
  type DatabaseTableDeclaration,
  validateDatabaseDeclarations,
} from '../core/validateDatabaseDeclarations';
import { serializeTableSchema } from './serializeTableSchema';

/** Configuration sections read by {@link prepareDatabaseTables}. */
export type DatabaseConfigurationInput = Pick<
  IntlayerConfig,
  'schemas' | 'database'
> & {
  internationalization: Pick<IntlayerConfig['internationalization'], 'locales'>;
};

/** Result of {@link prepareDatabaseTables}. */
export type PreparedDatabaseTables = {
  /** Tables ready to push, empty when an error was found. */
  tables: TableDefinition[];
  /** Trusted issuers of end-user tokens (`database.auth`), pushed with the tables. */
  auth: DatabaseJwtConfig[];
  /** Errors and warnings, deduplicated. */
  issues: SchemaIssues;
};

/** Keeps the first issue of each `(table, code, path)`. */
const deduplicateIssues = (issues: SchemaIssues): SchemaIssues => {
  const seenKeys = new Set<string>();

  return issues.filter((issue: SchemaIssue) => {
    const key = `${issue.table}\0${issue.code}\0${issue.path ?? ''}`;

    if (seenKeys.has(key)) return false;

    seenKeys.add(key);
    return true;
  });
};

/**
 * Serializes and checks the tables declared in `database.tables`, ready for
 * `PUT /database/schemas` (spec §5.1).
 *
 * @example
 * ```ts
 * const { tables, issues } = await prepareDatabaseTables(getConfiguration());
 * if (hasSchemaErrors(issues)) process.exit(1);
 * ```
 *
 * @param configuration - Configuration with `schemas`, `database` and locales.
 */
export const prepareDatabaseTables = async (
  configuration: DatabaseConfigurationInput
): Promise<PreparedDatabaseTables> => {
  const schemas: Record<string, ConfigSchema> = configuration.schemas ?? {};
  const tableConfigs = configuration.database?.tables ?? {};

  const serializedTables = await Promise.all(
    Object.entries(tableConfigs).map(async ([name, config]) => {
      const schema = schemas[name];

      return {
        name,
        config,
        serialized: schema
          ? await serializeTableSchema(name, schema as unknown as ZodType)
          : undefined,
      };
    })
  );

  const declarations: DatabaseTableDeclaration[] = serializedTables.map(
    ({ name, config, serialized }) => ({
      name,
      config,
      jsonSchema: serialized?.jsonSchema,
    })
  );

  const auth = normalizeDatabaseAuth(configuration.database?.auth);

  const issues = deduplicateIssues([
    ...serializedTables.flatMap(({ serialized }) => serialized?.warnings ?? []),
    ...validateDatabaseAuth(configuration.database?.auth),
    ...validateDatabaseDeclarations(declarations, {
      localeCount: configuration.internationalization.locales.length,
      hasAuth: auth.length > 0,
    }),
  ]);

  if (issues.some((issue) => issue.severity === 'error')) {
    return { tables: [], auth: [], issues };
  }

  const tables = serializedTables.flatMap(({ name, config, serialized }) =>
    serialized
      ? [
          {
            name,
            ...(serialized.description
              ? { description: serialized.description }
              : {}),
            jsonSchema: serialized.jsonSchema,
            schemaHash: serialized.schemaHash,
            options: normalizeTableOptions(config),
          } satisfies TableDefinition,
        ]
      : []
  );

  return { tables, auth, issues };
};
