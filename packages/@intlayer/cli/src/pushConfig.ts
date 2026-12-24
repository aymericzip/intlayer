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
  findFlagContentConflicts,
  getFlagContentBindings,
} from './utils/flagContentBindings';
import { getProjectFramework } from './utils/getProjectFramework';
import {
  hasDatabaseTables,
  type PushDatabaseSchemasOptions,
  pushDatabaseSchemas,
} from './utils/pushDatabaseSchemas';
import { selectCmsEnvironment } from './utils/selectCmsEnvironment';
import { toProjectConfiguration } from './utils/toProjectConfiguration';

type PushOptions = PushDatabaseSchemasOptions & {
  configOptions?: GetConfigurationOptions;
};

export const pushConfig = async (options?: PushOptions) => {
  const config = getConfiguration(options?.configOptions);
  logConfigDetails(options?.configOptions);

  const appLogger = getAppLogger(config);

  const hasCMSAuth = await checkCMSAuth(config, false);

  if (!hasCMSAuth) {
    process.exitCode = 1;
    return;
  }

  const intlayerAPI = await getAuthenticatedAPI(config);

  const environmentSelected = await selectCmsEnvironment(
    options?.configOptions?.env,
    intlayerAPI,
    config
  );
  if (!environmentSelected) {
    process.exitCode = 1;
    return;
  }

  // A dry run only reports the table changes (spec §5.1)
  if (options?.dryRun) {
    appLogger('Dry run: the project configuration is not pushed.');
  } else {
    // Push the project configuration
    const pushConfigurationResult =
      await intlayerAPI.project.pushProjectConfiguration({
        ...toProjectConfiguration(config),
        sidebarSections: {
          database: config.database !== undefined,
          variants: Object.values(config.database?.tables ?? {}).some((table) =>
            Boolean(table.variants)
          ),
          flags: config.flags !== undefined,
        },
        framework: getProjectFramework(config.system.baseDir),
      });

    if (!pushConfigurationResult.data) {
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
    appLogger(
      colorizeObject({
        configuration: pushConfigurationResult.data.configuration,
        sidebarSections: pushConfigurationResult.data.sidebarSections,
        framework: pushConfigurationResult.data.framework,
      })
    );
    appLogger(colorize('--------------------------------', GREY_DARK));
  }

  // The flags of `flags`, on the same environment
  const flagDeclarations = config.flags ?? {};

  if (!options?.dryRun && Object.keys(flagDeclarations).length > 0) {
    const pushFlagsResult = await intlayerAPI.flag.pushFlagDeclarations({
      flags: flagDeclarations,
      content: getFlagContentBindings(config.experiments),
    });

    if (!pushFlagsResult.data) {
      appLogger('Error pushing the feature flags', { level: 'error' });
      process.exitCode = 1;
    } else {
      appLogger(
        `Feature flags pushed: ${pushFlagsResult.data.map((flag) => colorize(flag.key, CYAN)).join(', ')}`
      );

      for (const conflict of findFlagContentConflicts(pushFlagsResult.data)) {
        appLogger(
          `The ${conflict.type} ${colorize(conflict.name, CYAN)} follows the flag ${colorize(conflict.flagKey, CYAN)} in the configuration and the flag ${colorize(conflict.contentFlagKey, CYAN)} created in Studio: delete one of them`,
          { level: 'warn' }
        );
      }
    }
  }

  // Then the tables of `database.tables`, on the same environment
  if (!hasDatabaseTables(config)) return;

  const isPushed = await pushDatabaseSchemas(config, intlayerAPI, {
    dryRun: options?.dryRun,
    force: options?.force,
  });

  if (!isPushed) process.exitCode = 1;
};
