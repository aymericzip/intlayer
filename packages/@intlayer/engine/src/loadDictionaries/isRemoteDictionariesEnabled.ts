import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Whether the build loads the dictionaries of the CMS: `studio.enabled` is not
 * `false` and the configuration wires both credentials.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @returns `true` when the CMS dictionaries must be loaded.
 */
export const isRemoteDictionariesEnabled = (
  configuration: Pick<IntlayerConfig, 'auth' | 'studio'>
): boolean =>
  configuration.studio?.enabled !== false &&
  Boolean(configuration.auth?.clientId && configuration.auth?.clientSecret);
