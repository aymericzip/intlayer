import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { logConfigDetails } from '@intlayer/engine/cli';
import { checkCMSAuth, getAuthenticatedAPI } from './utils/checkAccess';
import {
  hasDatabaseTables,
  type PushDatabaseSchemasOptions,
  pushDatabaseSchemas,
} from './utils/pushDatabaseSchemas';
import { selectCmsEnvironment } from './utils/selectCmsEnvironment';

/** Options of {@link pushDatabase}. */
export type PushDatabaseOptions = PushDatabaseSchemasOptions & {
  configOptions?: GetConfigurationOptions;
};

/**
 * `intlayer database push` (alias `intlayer db push`): pushes the tables of
 * `database.tables` only, without the project configuration (spec §5.4).
 *
 * @param options - Push mode and configuration options.
 */
export const pushDatabase = async ({
  configOptions,
  ...pushOptions
}: PushDatabaseOptions = {}): Promise<void> => {
  const configuration = getConfiguration(configOptions);
  logConfigDetails(configOptions);

  const appLogger = getAppLogger(configuration);

  if (!hasDatabaseTables(configuration)) {
    appLogger(
      [
        'No',
        colorize('database.tables', ANSIColors.CYAN),
        'in the configuration. Run',
        colorize('npx intlayer init database', ANSIColors.CYAN),
        'to set up Intlayer Database.',
      ],
      { level: 'warn' }
    );
    return;
  }

  const hasCMSAuth = await checkCMSAuth(configuration, false);

  if (!hasCMSAuth) {
    process.exitCode = 1;
    return;
  }

  const intlayerAPI = await getAuthenticatedAPI(configuration);

  await selectCmsEnvironment(configOptions?.env, intlayerAPI, configuration);

  const isPushed = await pushDatabaseSchemas(
    configuration,
    intlayerAPI,
    pushOptions
  );

  if (!isPushed) process.exitCode = 1;
};
