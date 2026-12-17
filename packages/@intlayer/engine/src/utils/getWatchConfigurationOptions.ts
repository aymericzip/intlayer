import type { GetConfigurationOptions } from '@intlayer/config/node';
import type { IntlayerConfig } from '@intlayer/types/config';

/**
 * Options the watcher loads the configuration with, at start and on each
 * change of the configuration file: the caller's options (`override`, `env`…),
 * on the project of the given configuration rather than the working directory.
 *
 * @param configuration - Configuration the watcher was started with.
 * @param configOptions - Options the caller loaded it with.
 */
export const getWatchConfigurationOptions = (
  configuration: IntlayerConfig | undefined,
  configOptions: GetConfigurationOptions | undefined
): GetConfigurationOptions => ({
  ...configOptions,
  baseDir: configOptions?.baseDir ?? configuration?.system.baseDir,
});
