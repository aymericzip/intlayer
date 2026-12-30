import { readFileSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizePath, logger, v, x } from '@intlayer/config/logger';
import { buildLogFields, searchConfigurationFile } from '@intlayer/config/node';
import { getDeclarationFormat } from '../contentRules/resolveContentRules';
import { runFormatCommand } from '../detectFormatCommand';
import { findPackageJsonFiles } from './utils/intlayerDependencies';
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

/** Dependencies declared in the `package.json` of the project. */
const getInstalledPackages = (baseDir: string): string[] => {
  try {
    const packageJSON = JSON.parse(
      readFileSync(join(baseDir, 'package.json'), 'utf8')
    ) as Record<string, Record<string, string> | undefined>;

    return ['dependencies', 'devDependencies', 'peerDependencies'].flatMap(
      (field) => Object.keys(packageJSON[field] ?? {})
    );
  } catch {
    return [];
  }
};

/**
 * Extension of a configuration file name (`intlayer.config.ts` → `ts`). The
 * `.intlayerrc` file holds JSON.
 */
const getConfigFileExtension = (filePath: string): string => {
  const fileName = basename(filePath);

  return fileName === '.intlayerrc'
    ? 'json'
    : (fileName.split('.').pop() ?? 'ts');
};

/**
 * Migrates an Intlayer configuration file from v9 to v10 in place: the keys
 * of `editor` that moved to `auth`, `studio` and `liveContent` are moved,
 * `studio.backendURL` goes to `auth`, and the
 * content sources become content rules, values kept as written. The formatter
 * detected in the project then runs on the file.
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
      `${x} No Intlayer configuration file found in ${colorizePath(baseDir)}. Create one with ${colorize('npx intlayer init', ANSIColors.MAGENTA)}`,
      { level: 'warn' }
    );
    return undefined;
  }

  const displayPath = relative(baseDir, filePath) || basename(filePath);
  const content = await readFile(filePath, 'utf8');
  const migration = migrateIntlayerConfig(
    content,
    getConfigFileExtension(filePath),
    {
      installedPackages: getInstalledPackages(baseDir),
      declarationFormat: getDeclarationFormat(baseDir),
    }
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

  for (const note of migration.notes) {
    logger(`${x} ${note}`, { level: 'warn' });
  }

  for (const packageName of migration.removedPackages) {
    logger(
      `${v} ${colorize(packageName, ANSIColors.BLUE)} is no longer used by ${colorizePath(displayPath)}: it can be removed from the dependencies`
    );
  }

  if (/\bpreset\s*["']?\s*:/.test(content)) {
    logger(
      `${x} ${colorizePath(displayPath)} extends a preset: migrate it too with ${colorize('npx intlayer config migrate --file <preset>', ANSIColors.MAGENTA)}`,
      { level: 'warn' }
    );
  }

  const hasChanges = migration.content !== content;

  if (!hasChanges) {
    logger(
      migration.skippedKeys.length > 0
        ? `${colorizePath(displayPath)} is not changed`
        : `${v} ${colorizePath(displayPath)} is up to date`
    );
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
    log: buildLogFields(),
  });
  logger(`${v} Migrated ${colorizePath(displayPath)} to the v10 configuration`);

  return { ...migration, filePath, isWritten: true };
};

export type MigrateConfigFilesOptions = Pick<
  MigrateConfigFileOptions,
  'dryRun'
>;

/**
 * Migrates the configuration file of a project and of every package below it
 * (monorepo workspaces), as {@link migrateConfigFile} does. A file that cannot
 * be read is reported, and the others are still migrated.
 *
 * @param baseDir - Root of the project or of the monorepo.
 * @param options - Dry run.
 * @returns The result of each configuration file found.
 */
export const migrateConfigFiles = async (
  baseDir: string,
  options: MigrateConfigFilesOptions = {}
): Promise<MigrateConfigFileResult[]> => {
  const packageJSONPaths = await findPackageJsonFiles(baseDir);
  const configurationFilePaths = new Set(
    [
      baseDir,
      ...packageJSONPaths.map((path) => resolve(baseDir, dirname(path))),
    ].flatMap(
      (directory) =>
        searchConfigurationFile(directory).configurationFilePath ?? []
    )
  );

  if (configurationFilePaths.size === 0) {
    // Reports the missing file
    await migrateConfigFile(baseDir, options);
    return [];
  }

  const results: MigrateConfigFileResult[] = [];

  // One after the other, so that the logs of a file stay together
  for (const filePath of configurationFilePaths) {
    const packageDirectory = dirname(filePath);

    if (configurationFilePaths.size > 1) {
      logger(colorizePath(relative(baseDir, filePath) || basename(filePath)));
    }

    try {
      const result = await migrateConfigFile(packageDirectory, {
        ...options,
        filePath,
      });

      if (result) results.push(result);
    } catch (error) {
      logger(
        `${x} Could not migrate ${colorizePath(relative(baseDir, filePath))}: ${(error as Error).message}`,
        { level: 'error' }
      );
    }
  }

  return results;
};
