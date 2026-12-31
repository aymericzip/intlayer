import type { EnvironmentAPI, IntlayerAPIProxy } from '@intlayer/api';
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
import type { IntlayerConfig } from '@intlayer/types/config';
import { checkCMSAuth, getAuthenticatedAPI } from './utils/checkAccess';
import {
  findFlagContentConflicts,
  getFlagContentBindings,
} from './utils/flagContentBindings';
import {
  hasDatabaseTables,
  type PushDatabaseSchemasOptions,
  pushDatabaseSchemas,
} from './utils/pushDatabaseSchemas';
import { selectCmsEnvironment } from './utils/selectCmsEnvironment';
import {
  toProjectConfiguration,
  toProjectConfigurationPush,
} from './utils/toProjectConfiguration';

type PushOptions = PushDatabaseSchemasOptions & {
  configOptions?: GetConfigurationOptions;
};

/** Prints the settings Studio stored. */
const logPushedSettings = (
  appLogger: ReturnType<typeof getAppLogger>,
  settings: object
): void => {
  const separator = colorize('--------------------------------', GREY_DARK);

  appLogger(separator);
  appLogger(colorizeObject(settings));
  appLogger(separator);
};

/** Pushes the configuration of production, shared by the whole project. */
const pushProjectConfiguration = async (
  intlayerAPI: IntlayerAPIProxy,
  config: IntlayerConfig
): Promise<void> => {
  const appLogger = getAppLogger(config);

  const pushConfigurationResult =
    await intlayerAPI.project.pushProjectConfiguration(
      toProjectConfigurationPush(config)
    );

  if (!pushConfigurationResult.data) {
    appLogger(
      `Error pushing project configuration. Run ${colorize('npx intlayer login', CYAN)} command to authenticate.`,
      {
        level: 'error',
      }
    );
    throw new Error('Error pushing project configuration');
  }

  const { configuration, sidebarSections, framework } =
    pushConfigurationResult.data;

  appLogger('Project configuration pushed successfully');
  logPushedSettings(appLogger, { configuration, sidebarSections, framework });
};

/**
 * Pushes the configuration of an environment, as its application URL. The
 * settings of the project, which are those of production, do not change.
 */
const pushEnvironmentConfiguration = async (
  environment: EnvironmentAPI,
  intlayerAPI: IntlayerAPIProxy,
  config: IntlayerConfig
): Promise<void> => {
  const appLogger = getAppLogger(config);
  const environmentId = String(environment.id);

  const { data: environments } =
    await intlayerAPI.environment.updateEnvironment(environmentId, {
      configuration: toProjectConfiguration(config),
    });

  if (!environments) {
    throw new Error('Error pushing environment configuration');
  }

  appLogger(
    `Configuration of the environment ${colorize(environment.name, CYAN)} pushed successfully`
  );
  logPushedSettings(appLogger, {
    configuration: environments.find(({ id }) => String(id) === environmentId)
      ?.configuration,
  });
};

/**
 * Whether Studio still holds flags of a previous configuration. Without any
 * declared flag, a push must release them; an access key that cannot read the
 * flags has none to release.
 */
const hasPushedFlags = async (
  intlayerAPI: IntlayerAPIProxy
): Promise<boolean> => {
  try {
    const { data: flags } = await intlayerAPI.flag.getFlags();

    return (flags ?? []).some(
      (flag) => flag.isDeclared && flag.kind !== 'content'
    );
  } catch {
    return false;
  }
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
    const { data: cliSession } = await intlayerAPI.oAuth.getCliSessionMe();
    const environment = cliSession?.environment;

    if (environment && !environment.isDefault) {
      await pushEnvironmentConfiguration(environment, intlayerAPI, config);
    } else {
      await pushProjectConfiguration(intlayerAPI, config);
    }
  }

  // The flags of `flags`, on the same environment
  const flagDeclarations = config.flags ?? {};

  const hasDeclaredFlags = Object.keys(flagDeclarations).length > 0;

  if (
    !options?.dryRun &&
    (hasDeclaredFlags || (await hasPushedFlags(intlayerAPI)))
  ) {
    const pushFlagsResult = await intlayerAPI.flag.pushFlagDeclarations({
      flags: flagDeclarations,
      content: getFlagContentBindings(config.experiments),
    });

    if (!pushFlagsResult.data) {
      appLogger('Error pushing the feature flags', { level: 'error' });
      process.exitCode = 1;
    } else {
      appLogger(
        hasDeclaredFlags
          ? `Feature flags pushed: ${pushFlagsResult.data.map((flag) => colorize(flag.key, CYAN)).join(', ')}`
          : 'No feature flag declared anymore: delete the previous ones in Studio'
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
