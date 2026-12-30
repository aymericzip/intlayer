import type { GetConfigurationOptions } from '@intlayer/config/node';
import { migrateConfigFile, migrateConfigFiles } from '@intlayer/engine/cli';

export type MigrateConfigOptions = {
  /**
   * Configuration file to migrate (a preset, for instance). Default: the one
   * of the project and of each workspace below it.
   */
  file?: string;
  /** Report the keys to move without writing the file. */
  dryRun?: boolean;
  configOptions?: GetConfigurationOptions;
};

/**
 * `intlayer config migrate`: moves the v9 keys of the configuration file to
 * their v10 place (`editor` → `auth`, `studio`, `liveContent`, content sources →
 * content rules), and `studio.backendURL` to `auth.backendURL`. Without `file`,
 * the configuration files of the workspaces below the project are migrated too.
 */
export const migrateConfig = async ({
  file,
  dryRun,
  configOptions,
}: MigrateConfigOptions = {}) => {
  const baseDir = configOptions?.baseDir ?? process.cwd();

  if (file) {
    await migrateConfigFile(baseDir, { filePath: file, dryRun });
    return;
  }

  await migrateConfigFiles(baseDir, { dryRun });
};
