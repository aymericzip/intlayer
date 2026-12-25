import type { AIOptions } from '@intlayer/ai';
import type {
  EnvironmentAPI,
  IntlayerAPIProxy,
  ProjectAPI,
} from '@intlayer/api';
import { getIntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { extractErrorMessage } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import { login } from '../auth/login';
import { type CliSessionData, readCliSessionToken } from '../auth/sessionToken';
import { checkConfigConsistency } from './checkConfigConsistency';
import { toProjectConfiguration } from './toProjectConfiguration';

export const getAuthenticatedAPI = async (
  configuration?: IntlayerConfig
): Promise<IntlayerAPIProxy> => {
  let sessionData: CliSessionData | null = null;

  // First use session data if it exists
  if (configuration) {
    sessionData = await readCliSessionToken(configuration);
  }

  return getIntlayerAPIProxy(undefined, configuration, sessionData?.token);
};

/**
 * Configuration Studio stores for an environment: its own one, else the one of
 * the project.
 *
 * @param project - Project of the session.
 * @param sessionEnvironment - Environment selected in the session.
 * @param environmentName - Environment of `--env`, which wins.
 */
const getRemoteConfiguration = (
  project: ProjectAPI,
  sessionEnvironment: EnvironmentAPI | null | undefined,
  environmentName: string | undefined
): ProjectAPI['configuration'] => {
  const environment = environmentName
    ? project.environments?.find(
        ({ name, id }) =>
          name.toLowerCase() === environmentName.toLowerCase() ||
          String(id) === environmentName
      )
    : sessionEnvironment;

  return (
    (!environment?.isDefault && environment?.configuration) ||
    project.configuration
  );
};

const checkProjectConfigConsistency = (
  project: { configuration?: any } | null | undefined,
  configuration: IntlayerConfig,
  appLogger: ReturnType<typeof getAppLogger>
): void => {
  if (!project?.configuration) return;

  try {
    let remoteConfigToCheck = project.configuration;

    if (
      remoteConfigToCheck.ai &&
      'apiKeyConfigured' in remoteConfigToCheck.ai
    ) {
      const { apiKeyConfigured, ...restAi } = remoteConfigToCheck.ai as any;
      remoteConfigToCheck = { ...remoteConfigToCheck, ai: restAi };
    }

    checkConfigConsistency(
      remoteConfigToCheck,
      toProjectConfiguration(configuration)
    );
  } catch {
    appLogger(
      [
        'Remote configuration is not up to date. The project configuration does not match the local configuration.',
        'You can push the configuration by running',
        colorize('npx intlayer configuration push', ANSIColors.CYAN),
        colorize('(see doc:', ANSIColors.GREY_LIGHT),
        colorize(
          'https://intlayer.org/doc/concept/cli/push',
          ANSIColors.GREY_DARK
        ),
        colorize(')', ANSIColors.GREY_LIGHT),
        '.',
      ],
      { level: 'warn' }
    );
  }
};

export const checkCMSAuth = async (
  configuration: IntlayerConfig,
  shouldCheckConfigConsistency: boolean = true,
  shouldAutoLogin: boolean = true,
  environmentName?: string
): Promise<boolean> => {
  const appLogger = getAppLogger(configuration);

  // Try CLI session token first (short-lived 2h token stored in tempDir)
  const sessionData = await readCliSessionToken(configuration);
  if (sessionData) {
    const intlayerAPI = getIntlayerAPIProxy(
      undefined,
      configuration,
      sessionData.token
    );

    try {
      const result = await intlayerAPI.oAuth.getCliSessionMe();
      const project = result.data?.project;
      const environment = result.data?.environment;

      // Kept by the session between commands, so never silently
      if (environment && !environment.isDefault) {
        appLogger(
          `Environment selected in this session: ${colorize(environment.name, ANSIColors.CYAN)}`
        );
      }

      if (project && shouldCheckConfigConsistency) {
        checkProjectConfigConsistency(
          {
            configuration: getRemoteConfiguration(
              project,
              environment,
              environmentName
            ),
          },
          configuration,
          appLogger
        );
      }

      return true;
    } catch (error) {
      const message = extractErrorMessage(error);
      appLogger(message, { level: 'error' });
      appLogger(
        [
          'Run',
          colorize('npx intlayer login', ANSIColors.CYAN),
          'to set up a new session.',
        ],
        { level: 'error' }
      );
      return false;
    }
  }

  // Fall back to client_credentials (access key)
  const hasCMSAuth =
    configuration.auth.clientId && configuration.auth.clientSecret;
  if (!hasCMSAuth) {
    if (shouldAutoLogin) {
      appLogger(
        [
          'No credentials found. Starting login...',
          colorize('( Set', ANSIColors.GREY_LIGHT),
          colorize('INTLAYER_CLIENT_ID', ANSIColors.BLUE),
          colorize('and', ANSIColors.GREY_LIGHT),
          colorize('INTLAYER_CLIENT_SECRET', ANSIColors.BLUE),
          colorize('in your .env to skip this step)', ANSIColors.GREY_LIGHT),
        ],
        { level: 'warn' }
      );
      await login({ exitAfter: false });
      return checkCMSAuth(
        configuration,
        shouldCheckConfigConsistency,
        false,
        environmentName
      );
    }

    appLogger(
      [
        'Studio auth not provided. Run',
        colorize('npx intlayer login', ANSIColors.CYAN),
        'to authenticate, or set',
        colorize('INTLAYER_CLIENT_ID', ANSIColors.BLUE),
        'and',
        colorize('INTLAYER_CLIENT_SECRET', ANSIColors.BLUE),
        'in your .env file',
        colorize('(see doc:', ANSIColors.GREY_LIGHT),
        colorize(
          'https://intlayer.org/doc/concept/studio',
          ANSIColors.GREY_DARK
        ),
        colorize(')', ANSIColors.GREY_LIGHT),
        '.',
      ],
      { level: 'error' }
    );

    return false;
  }

  const intlayerAPI = getIntlayerAPIProxy(undefined, configuration);

  try {
    const result = await intlayerAPI.oAuth.getOAuth2AccessToken();

    const project = result.data?.project;

    if (!project) {
      appLogger('Project not found');
      return true;
    }

    if (shouldCheckConfigConsistency) {
      checkProjectConfigConsistency(
        {
          configuration: getRemoteConfiguration(
            project,
            undefined,
            environmentName
          ),
        },
        configuration,
        appLogger
      );
    }
  } catch (error) {
    const message = extractErrorMessage(error);
    appLogger(message, { level: 'error' });
    appLogger(
      [
        'Your access keys appear to be invalid. Run',
        colorize('npx intlayer login', ANSIColors.CYAN),
        'to set up new access keys.',
      ],
      { level: 'error' }
    );
    return false;
  }

  return true;
};

export const checkAIAccess = async (
  configuration: IntlayerConfig,
  aiOptions?: AIOptions,
  shouldCheckConfigConsistency: boolean = true
): Promise<boolean> => {
  const isOllama =
    configuration.ai?.provider === 'ollama' || aiOptions?.provider === 'ollama';
  const hasHisOwnAIAPIKey = Boolean(
    configuration.ai?.apiKey || aiOptions?.apiKey
  );

  if (hasHisOwnAIAPIKey || isOllama) {
    return true;
  }

  // No local AI key — delegate to Studio auth check (which will auto-login if needed)
  return await checkCMSAuth(configuration, shouldCheckConfigConsistency);
};
