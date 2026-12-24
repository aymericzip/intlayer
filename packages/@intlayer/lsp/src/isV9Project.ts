import { getV9ConfigurationKeys } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';
import { getInstalledIntlayerVersion } from './getInstalledIntlayerVersion';

/** First major version of Intlayer using the `$` content syntax. */
const DOLLAR_SYNTAX_MAJOR_VERSION = 10;

/**
 * Whether a project still runs Intlayer v9 or older: its installed packages
 * are, or its configuration holds options v10 replaced. The `nodeType` content
 * nodes are valid there.
 *
 * @param configuration - Configuration of the project, as loaded.
 */
export const isV9Project = (configuration: IntlayerConfig): boolean => {
  if (getV9ConfigurationKeys(configuration).length > 0) return true;

  const majorVersion = Number.parseInt(
    getInstalledIntlayerVersion(configuration.system.baseDir) ?? '',
    10
  );

  // Not installed, or an unreadable version (`NaN`): taken as current
  return majorVersion < DOLLAR_SYNTAX_MAJOR_VERSION;
};
