import { installMissingPackages } from './utils/installMissingPackages';

/**
 * Optional runtime package collecting content analytics and running A/B tests.
 * Installing it is enough to turn analytics on (`analytics.enabled` defaults to
 * `true` once it resolves from the project).
 */
export const ANALYTICS_PACKAGE_NAME = '@intlayer/analytics';

/**
 * Installs `@intlayer/analytics` as a runtime dependency of the project, at
 * `version` when given. Already declared, it is left as is.
 */
export const installAnalyticsPackage = async (
  rootDir: string,
  version?: string
): Promise<void> => {
  await installMissingPackages(rootDir, [ANALYTICS_PACKAGE_NAME], { version });
};
