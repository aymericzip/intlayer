import { CYAN, GREY_DARK } from '@intlayer/config/colors';
import {
  colorize,
  colorizeObject,
  getAppLogger,
} from '@intlayer/config/logger';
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

type PushOptions = PushDatabaseSchemasOptions & {
  configOptions?: GetConfigurationOptions;
};

export const pushConfig = async (options?: PushOptions) => {
  const config = getConfiguration(options?.configOptions);
  logConfigDetails(options?.configOptions);

  const appLogger = getAppLogger(config);

  const hasCMSAuth = await checkCMSAuth(config, false);

  if (!hasCMSAuth) return;

  const intlayerAPI = await getAuthenticatedAPI(config);

  await selectCmsEnvironment(options?.configOptions?.env, intlayerAPI, config);

  // A dry run only reports the table changes (spec §5.1)
  if (options?.dryRun) {
    appLogger('Dry run: the project configuration is not pushed.');
  } else {
    // Push the project configuration
    const getDictionariesKeysResult =
      await intlayerAPI.project.pushProjectConfiguration(config);

    if (!getDictionariesKeysResult.data) {
      appLogger(
        `Error pushing project configuration. Run ${colorize('npx intlayer login', CYAN)} command to authenticate.`,
        {
          level: 'error',
        }
      );
      throw new Error('Error pushing project configuration');
    }

    appLogger('Project configuration pushed successfully');

    appLogger(colorize('--------------------------------', GREY_DARK));
    appLogger(colorizeObject(getDictionariesKeysResult.data));
    appLogger(colorize('--------------------------------', GREY_DARK));
  }

  // Then the tables of `database.tables`, on the same environment
  if (!hasDatabaseTables(config)) return;

  const isPushed = await pushDatabaseSchemas(config, intlayerAPI, {
    dryRun: options?.dryRun,
    force: options?.force,
  });

  if (!isPushed) process.exitCode = 1;
};
