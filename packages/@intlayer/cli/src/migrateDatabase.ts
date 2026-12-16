import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { extractErrorMessage } from '@intlayer/config/utils';
import { logConfigDetails } from '@intlayer/engine/cli';
import { checkCMSAuth, getAuthenticatedAPI } from './utils/checkAccess';
import { loadDatabaseMigrations } from './utils/loadDatabaseMigrations';
import { runFunctionMigrations } from './utils/runFunctionMigrations';
import { selectCmsEnvironment } from './utils/selectCmsEnvironment';

/** Options of the migration commands. */
export type MigrateDatabaseOptions = {
  configOptions?: GetConfigurationOptions;
};

/** Authenticated API client in the environment of the CLI session. */
const connect = async (configOptions?: GetConfigurationOptions) => {
  const configuration = getConfiguration(configOptions);
  logConfigDetails(configOptions);

  if (!(await checkCMSAuth(configuration, false))) return null;

  const intlayerAPI = await getAuthenticatedAPI(configuration);

  await selectCmsEnvironment(configOptions?.env, intlayerAPI, configuration);

  return { configuration, intlayerAPI };
};

/**
 * `intlayer db migrate`: resumes the migrations written as a function that
 * are still pending in the environment (spec §5.4, §5.5.3). Declarative
 * migrations run on the backend after `intlayer db push`.
 *
 * @param options - Configuration options.
 */
export const migrateDatabase = async ({
  configOptions,
}: MigrateDatabaseOptions = {}): Promise<void> => {
  const connection = await connect(configOptions);

  if (!connection) {
    process.exitCode = 1;
    return;
  }

  const { configuration, intlayerAPI } = connection;
  const appLogger = getAppLogger(configuration);
  const { functions } = await loadDatabaseMigrations(configuration);
  const response = await intlayerAPI.database.getMigrations({
    status: ['pending', 'running', 'paused'],
  });
  const pending = (response.data?.migrations ?? [])
    .filter((migration) => migration.kind === 'function')
    .sort((left, right) =>
      (left.migrationId ?? '').localeCompare(right.migrationId ?? '')
    );

  if (pending.length === 0) {
    appLogger('No migration written as a function is pending.');
    return;
  }

  const { isSuccess } = await runFunctionMigrations(
    configuration,
    intlayerAPI,
    pending,
    functions
  );

  if (!isSuccess) process.exitCode = 1;
};

/**
 * `intlayer db migration revert <id>`: undoes an applied declarative
 * migration outside production, when no other environment applied it (spec
 * §5.6). The table goes back to its previous schema; the next push applies
 * the migration again unless its file is removed.
 *
 * @param migrationId - File name of the migration, without extension.
 * @param options - Configuration options.
 */
export const revertDatabaseMigration = async (
  migrationId: string,
  { configOptions }: MigrateDatabaseOptions = {}
): Promise<void> => {
  const connection = await connect(configOptions);

  if (!connection) {
    process.exitCode = 1;
    return;
  }

  const { configuration, intlayerAPI } = connection;
  const appLogger = getAppLogger(configuration);
  const response = await intlayerAPI.database.getMigrations({
    status: ['done'],
  });
  const migration = response.data?.migrations.find(
    (candidate) => candidate.migrationId === migrationId
  );

  if (!migration) {
    appLogger(
      [
        'No applied migration',
        colorize(migrationId, ANSIColors.BEIGE),
        'in this environment.',
      ],
      { level: 'error' }
    );
    process.exitCode = 1;
    return;
  }

  try {
    await intlayerAPI.database.controlMigration({
      migrationId: migration.id,
      action: 'revert',
    });
    appLogger([
      'Migration',
      colorize(migrationId, ANSIColors.BEIGE),
      'reverted: the table is back to its previous schema. Remove or change the migration file before the next push.',
    ]);
  } catch (error) {
    appLogger(['Revert refused:', extractErrorMessage(error)], {
      level: 'error',
    });
    process.exitCode = 1;
  }
};
