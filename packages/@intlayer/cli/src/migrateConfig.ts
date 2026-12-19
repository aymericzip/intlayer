import type { GetConfigurationOptions } from '@intlayer/config/node';
import { migrateConfigFile } from '@intlayer/engine/cli';

export type MigrateConfigOptions = {
  /** Configuration file to migrate (a preset, for instance). */
  file?: string;
  /** Report the keys to move without writing the file. */
  dryRun?: boolean;
  configOptions?: GetConfigurationOptions;
};

/**
 * `intlayer config migrate`: moves the v9 keys of the configuration file to
 * their v10 place (`editor` → `auth`, `cms`, `liveSync`).
 */
export const migrateConfig = async (options: MigrateConfigOptions = {}) => {
  await migrateConfigFile(options.configOptions?.baseDir ?? process.cwd(), {
    filePath: options.file,
    dryRun: options.dryRun,
  });
};
