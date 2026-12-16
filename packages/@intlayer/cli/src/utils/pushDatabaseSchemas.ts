import type { IntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import {
  type ANSIColorsType,
  colorize,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import { extractErrorMessage } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { loadDatabaseMigrations } from './loadDatabaseMigrations';
import { runFunctionMigrations } from './runFunctionMigrations';

/** Options of {@link pushDatabaseSchemas}. */
export type PushDatabaseSchemasOptions = {
  /** Report the changes without applying them. */
  dryRun?: boolean;
  /**
   * Apply incompatible changes even when records fail the new schema; they
   * are marked invalid. Needs `databaseSchema:admin`.
   */
  force?: boolean;
};

type PushSchemasData = NonNullable<
  Awaited<ReturnType<IntlayerAPIProxy['database']['pushSchemas']>>['data']
>;

/** Diff of one table, as the backend classifies it (spec §5.2). */
type TableReport = PushSchemasData['reports'][number];

const CLASSIFICATION_COLORS: Record<
  TableReport['classification'],
  ANSIColorsType
> = {
  created: ANSIColors.GREEN,
  unchanged: ANSIColors.GREY,
  compatible: ANSIColors.BLUE,
  incompatible: ANSIColors.ORANGE,
  archived: ANSIColors.GREY_DARK,
};

/**
 * Whether the configuration has a `database.tables` section. An empty
 * section is still pushed: the backend then archives every remote table.
 */
export const hasDatabaseTables = (configuration: IntlayerConfig): boolean =>
  configuration.database?.tables !== undefined;

/** Loads the serializer of `@intlayer/db`, an optional peer dependency. */
const loadSchemaHelpers = async () => {
  try {
    return await import('@intlayer/db/schema');
  } catch {
    return undefined;
  }
};

/** Formats the diff of one table: a heading line, then one line per change. */
const formatTableReport = (report: TableReport): string[] => {
  const heading = [
    colorize('-', ANSIColors.GREY_DARK),
    colorize(report.table, ANSIColors.BEIGE),
    colorize(
      report.classification,
      CLASSIFICATION_COLORS[report.classification]
    ),
  ];

  if (report.invalidRecordCount) {
    heading.push(
      `${colorize('(', ANSIColors.GREY)}${colorizeNumber(report.invalidRecordCount)}${colorize(' invalid records)', ANSIColors.GREY)}`
    );
  }

  const changeLines = report.changes.map((change) =>
    [
      '   ',
      change.path ? colorize(`${change.path}:`, ANSIColors.GREY_LIGHT) : '',
      colorize(
        change.message,
        change.compatibility === 'incompatible'
          ? ANSIColors.ORANGE
          : ANSIColors.GREY
      ),
      change.dataLoss ? colorize('(data loss)', ANSIColors.RED) : '',
    ]
      .filter(Boolean)
      .join(' ')
  );

  return [heading.join(' '), ...changeLines];
};

/**
 * Pushes the tables of `database.tables` to the environment of the CLI session
 * (spec §5.1), then logs the diff of each table.
 *
 * @param configuration - Configuration with `schemas`, `database` and locales.
 * @param intlayerAPI - Authenticated API client of the CLI session.
 * @param options - Push mode.
 * @returns Whether the push succeeded; a dry run succeeds when it reports.
 */
export const pushDatabaseSchemas = async (
  configuration: IntlayerConfig,
  intlayerAPI: IntlayerAPIProxy,
  { dryRun = false, force = false }: PushDatabaseSchemasOptions = {}
): Promise<boolean> => {
  const appLogger = getAppLogger(configuration);
  const schemaHelpers = await loadSchemaHelpers();

  if (!schemaHelpers) {
    appLogger(
      [
        'Install',
        colorize('@intlayer/db', ANSIColors.CYAN),
        'to push the tables of',
        colorize('database.tables', ANSIColors.CYAN),
      ],
      { level: 'error' }
    );
    return false;
  }

  const { tables, issues } =
    await schemaHelpers.prepareDatabaseTables(configuration);

  for (const issue of issues) {
    const location = issue.path ? `${issue.table}.${issue.path}` : issue.table;

    appLogger([colorize(location, ANSIColors.BEIGE), issue.message], {
      level: issue.severity === 'error' ? 'error' : 'warn',
    });
  }

  if (schemaHelpers.hasSchemaErrors(issues)) {
    appLogger('Database tables not pushed: fix the errors above.', {
      level: 'error',
    });
    return false;
  }

  const { migrations, functions, skipped } =
    await loadDatabaseMigrations(configuration);
  // Trusted end-user token issuers (spec §9.7); none without `database.auth`
  const authConfig = configuration.database?.auth;
  const authIssuers = authConfig
    ? [authConfig.jwt].flat().map(({ jwksURL, issuer, audience }) => ({
        jwksURL,
        issuer,
        audience,
      }))
    : [];

  for (const skippedMigration of skipped) {
    appLogger(
      [
        'Migration',
        colorize(skippedMigration.file, ANSIColors.BEIGE),
        'skipped:',
        skippedMigration.reason,
      ],
      { level: 'warn' }
    );
  }

  let pushResult: PushSchemasData | undefined;

  try {
    const response = await intlayerAPI.database.pushSchemas({
      tables,
      ...(migrations.length > 0 ? { migrations } : {}),
      ...(authIssuers.length > 0 ? { auth: { jwt: authIssuers } } : {}),
      dryRun,
      force,
    });
    pushResult = response.data ?? undefined;
  } catch (error) {
    appLogger(
      ['Error pushing the database tables:', extractErrorMessage(error)],
      { level: 'error' }
    );
    return false;
  }

  const reports = pushResult?.reports ?? [];

  appLogger(
    reports.length > 0
      ? ['Database tables:', ...reports.flatMap(formatTableReport)].join('\n')
      : 'No database table declared.'
  );

  if (dryRun) {
    appLogger('Dry run: no table was changed.');
    return true;
  }

  // Migrations written as a function run here, then reopen their table
  const functionMigrations = pushResult?.functionMigrations ?? [];

  if (pushResult?.applied && functionMigrations.length > 0) {
    const { isSuccess } = await runFunctionMigrations(
      configuration,
      intlayerAPI,
      functionMigrations,
      functions
    );

    if (!isSuccess) return false;
  }

  if (pushResult?.applied) {
    appLogger(
      migrations.length > 0
        ? `Database tables pushed successfully; pending migrations run in the background (see the Schema page of each table in the CMS)`
        : 'Database tables pushed successfully'
    );
    return true;
  }

  appLogger(
    [
      'Database tables not pushed: some records fail the new schema. Fix them, write a migration, or run again with',
      colorize('--force', ANSIColors.CYAN),
      'to mark them invalid.',
    ],
    { level: 'warn' }
  );
  return false;
};
