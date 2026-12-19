import { readFile, writeFile } from 'node:fs/promises';
import { basename, relative, resolve } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizePath, logger, v, x } from '@intlayer/config/logger';
import { buildLogFields, searchConfigurationFile } from '@intlayer/config/node';
import { runFormatCommand } from '../detectFormatCommand';
import {
  type MigrateIntlayerConfigResult,
  migrateIntlayerConfig,
} from './utils/migrateIntlayerConfig';

export type MigrateConfigFileOptions = {
  /**
   * Configuration file to migrate, relative to `baseDir` (a preset, for
   * instance). Default: the `intlayer.config.*` file of `baseDir`.
   */
  filePath?: string;
  /** Report the keys to move without writing the file. */
  dryRun?: boolean;
};

export type MigrateConfigFileResult = MigrateIntlayerConfigResult & {
  /** Absolute path of the migrated file. */
  filePath: string;
  /** Whether the file was written. */
  isWritten: boolean;
};

/** Extension of a configuration file name (`intlayer.config.ts` → `ts`). */
const getConfigFileExtension = (filePath: string): string =>
  basename(filePath).split('.').pop() ?? 'ts';

/**
 * Migrates an Intlayer configuration file from v9 to v10 in place: the keys
 * of `editor` that moved to `auth`, `cms` and `liveSync` are moved, with
 * their values kept as written. The formatter detected in the project then
 * runs on the file.
 *
 * @param baseDir - Project root, where the configuration file is searched.
 * @param options - File to migrate and dry run.
 * @returns The migration result, or `undefined` when no configuration file
 * was found.
 */
export const migrateConfigFile = async (
  baseDir: string,
  options: MigrateConfigFileOptions = {}
): Promise<MigrateConfigFileResult | undefined> => {
  const filePath = options.filePath
    ? resolve(baseDir, options.filePath)
    : searchConfigurationFile(baseDir).configurationFilePath;

  if (!filePath) {
    logger(
      `${x} No Intlayer configuration file found in ${colorizePath(baseDir)}`,
      {
        level: 'warn',
      }
    );
    return undefined;
  }

  const displayPath = relative(baseDir, filePath) || basename(filePath);
  const content = await readFile(filePath, 'utf8');
  const migration = migrateIntlayerConfig(
    content,
    getConfigFileExtension(filePath)
  );

  for (const { from, to } of migration.movedKeys) {
    logger(
      `${v} ${colorize(from, ANSIColors.GREY_LIGHT)} → ${colorize(to, ANSIColors.BLUE)}`
    );
  }

  for (const { path, reason } of migration.skippedKeys) {
    logger(`${x} ${colorize(path, ANSIColors.BLUE)} left in place: ${reason}`, {
      level: 'warn',
    });
  }

  if (/\bpreset\s*["']?\s*:/.test(content)) {
    logger(
      `${x} ${colorizePath(displayPath)} extends a preset: migrate it too with ${colorize('npx intlayer config migrate --file <preset>', ANSIColors.MAGENTA)}`,
      { level: 'warn' }
    );
  }

  const hasChanges = migration.content !== content;

  if (!hasChanges) {
    logger(`${v} ${colorizePath(displayPath)} is up to date`);
    return { ...migration, filePath, isWritten: false };
  }

  if (options.dryRun) {
    logger(`Dry run: ${colorizePath(displayPath)} is not written.`);
    return { ...migration, filePath, isWritten: false };
  }

  await writeFile(filePath, migration.content, 'utf8');
  // The formatter declared by the project, detected without evaluating the
  // configuration: its plugins or presets may not load yet
  runFormatCommand(filePath, {
    system: { baseDir },
    content: { formatCommand: undefined },
    log: buildLogFields(),
  });
  logger(`${v} Migrated ${colorizePath(displayPath)} to the v10 configuration`);

  return { ...migration, filePath, isWritten: true };
};
