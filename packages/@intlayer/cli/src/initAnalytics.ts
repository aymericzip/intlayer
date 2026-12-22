import { installAnalyticsPackage } from '@intlayer/engine/cli';
import { resolveProjectRoot } from './init';
import { loadPrompts } from './loadPrompts';

/** Options of {@link initAnalytics}. */
export type InitAnalyticsOptions = {
  /** Version to install `@intlayer/analytics` at (the running CLI version). */
  intlayerVersion?: string;
  /** Leaves out the Studio reminder, when the Studio step runs in the same flow. */
  hasStudioStep?: boolean;
};

/** Reminds that analytics reports to the Studio project of `auth.clientId`. */
export const ANALYTICS_CMS_MESSAGE =
  'Analytics sends its events to your Intlayer Studio project and stays off until `auth.clientId` is set. Run `intlayer init studio` if the project is not connected yet.';

/**
 * Turns analytics on: installs `@intlayer/analytics`, which is all it takes
 * (`analytics.enabled` defaults to `true` once the package is installed).
 * Never prompts.
 */
export const initAnalytics = async (
  projectRoot?: string,
  options: InitAnalyticsOptions = {}
): Promise<void> => {
  await installAnalyticsPackage(
    resolveProjectRoot(projectRoot),
    options.intlayerVersion
  );

  if (options.hasStudioStep) return;

  const p = await loadPrompts();

  p.log.info(ANALYTICS_CMS_MESSAGE);
};
