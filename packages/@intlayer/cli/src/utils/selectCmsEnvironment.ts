import type { IntlayerAPIProxy } from '@intlayer/api';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { extractErrorMessage } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Selects the CMS project environment that matches `environmentName`.
 *
 * Convention: session.activeEnvironmentId = null means "production" (default).
 * When the target environment is the project's default, the session is reset to
 * null, which only takes an API call if it had another environment selected.
 *
 * Returns false if the requested environment could not be selected.
 */
export const selectCmsEnvironment = async (
  environmentName: string | undefined,
  intlayerAPI: IntlayerAPIProxy,
  config: IntlayerConfig
): Promise<boolean> => {
  if (!environmentName) return true;

  const appLogger = getAppLogger(config);

  try {
    const sessionResult = await intlayerAPI.oAuth.getCliSessionMe();
    const project = sessionResult.data?.project;

    if (!project) {
      appLogger(
        `Cannot resolve environment "${environmentName}": no project selected in session.`,
        { level: 'error' }
      );
      return false;
    }

    const projectEnvironments = project.environments ?? [];

    // Older projects without any environments only have implicit production.
    if (
      !projectEnvironments.length &&
      environmentName.toLowerCase() === 'production'
    )
      return true;

    const targetEnvironment = projectEnvironments.find(
      (environment) =>
        environment.name.toLowerCase() === environmentName.toLowerCase() ||
        String(environment.id) === environmentName
    );

    if (!targetEnvironment) {
      const availableNames =
        projectEnvironments.map((environment) => environment.name).join(', ') ||
        'production';
      appLogger(
        `Environment "${environmentName}" not found in project. Available: ${colorize(availableNames, ANSIColors.BLUE)}.`,
        { level: 'error' }
      );
      return false;
    }

    // Production / default env → null convention
    if (targetEnvironment.isDefault) {
      const selectedEnvironment = sessionResult.data?.environment;

      if (selectedEnvironment && !selectedEnvironment.isDefault) {
        await intlayerAPI.environment.resetToProductionEnvironment();
      }

      appLogger(
        `Using environment: ${colorize(targetEnvironment.name, ANSIColors.CYAN)} (default)`
      );
      return true;
    }

    await intlayerAPI.environment.selectEnvironment(
      String(targetEnvironment.id)
    );

    appLogger(
      `Using environment: ${colorize(targetEnvironment.name, ANSIColors.CYAN)}`
    );
    return true;
  } catch (error) {
    appLogger(
      `Failed to select environment "${environmentName}": ${extractErrorMessage(error)}`,
      {
        level: 'error',
      }
    );
    return false;
  }
};
