import { readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { EXCLUDED_DIRECTORIES } from '@intlayer/config/defaultValues';
import { colorize, colorizePath, logger, v, x } from '@intlayer/config/logger';
import fg from 'fast-glob';
import type { MigrateConfigFileResult } from './migrateConfig';
import {
  detectPackageManager,
  findLockFileDir,
  type IntlayerDependencyRemoval,
  listIntlayerDependencies,
  runPackageInstall,
  writeIntlayerDependencyUpgrades,
} from './utils';

/** Files that can import a sync plugin: configurations, presets, scripts. */
const CODE_FILES_PATTERN = '**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}';

export type RemoveUnusedSyncPluginsOptions = {
  /** List the packages to remove without writing any file. */
  dryRun?: boolean;
  /** Write the `package.json` files, and leave the install to the user. */
  skipInstall?: boolean;
};

export type RemoveUnusedSyncPluginsResult = {
  /** Dependencies removed (or that would be, in dry-run mode). */
  removals: IntlayerDependencyRemoval[];
  /** Whether the install following the removal failed. */
  hasInstallFailed: boolean;
};

/** Packages among `packageNames` that a code file of the project mentions. */
const findUsedPackages = async (
  rootDir: string,
  packageNames: string[],
  migratedContents: Map<string, string>
): Promise<Set<string>> => {
  const filePaths = await fg(CODE_FILES_PATTERN, {
    cwd: rootDir,
    absolute: true,
    dot: true,
    ignore: [
      ...EXCLUDED_DIRECTORIES.map((directory) => `**/${directory}/**`),
      '**/.git/**',
    ],
  });
  const usedPackages = new Set<string>();

  // One after the other: a monorepo may hold more files than can be opened
  for (const filePath of filePaths) {
    if (usedPackages.size === packageNames.length) break;

    const content =
      migratedContents.get(resolve(filePath)) ??
      (await readFile(filePath, 'utf8'));

    for (const packageName of packageNames) {
      if (content.includes(packageName)) usedPackages.add(packageName);
    }
  }

  return usedPackages;
};

/**
 * Removes from every `package.json` the sync plugins that the configuration
 * migration converted to content rules, then runs a single install. A package
 * still mentioned in the code of the project (plugin left in place, preset,
 * other workspace) is kept.
 *
 * @param rootDir - Root of the project or of the monorepo.
 * @param configResults - Results of the configuration migration.
 * @param options - Dry run and install.
 */
export const removeUnusedSyncPlugins = async (
  rootDir: string,
  configResults: Pick<
    MigrateConfigFileResult,
    'filePath' | 'content' | 'removedPackages'
  >[],
  options: RemoveUnusedSyncPluginsOptions = {}
): Promise<RemoveUnusedSyncPluginsResult> => {
  const convertedPackages = [
    ...new Set(configResults.flatMap(({ removedPackages }) => removedPackages)),
  ];

  if (convertedPackages.length === 0) {
    return { removals: [], hasInstallFailed: false };
  }

  const usedPackages = await findUsedPackages(
    rootDir,
    convertedPackages,
    // A dry run leaves the v9 content on the disk
    new Map(
      configResults.map(({ filePath, content }) => [resolve(filePath), content])
    )
  );
  const packageJsonDependencies = await listIntlayerDependencies(rootDir);
  const removals = packageJsonDependencies.flatMap(
    ({ packageJsonPath, dependencies }) =>
      dependencies
        .filter(
          ({ packageName }) =>
            convertedPackages.includes(packageName) &&
            !usedPackages.has(packageName)
        )
        .map((dependency) => ({ ...dependency, packageJsonPath }))
  );

  for (const packageName of usedPackages) {
    logger(
      `${colorize(packageName, ANSIColors.BLUE)} is kept in the dependencies: other files of the project still use it`
    );
  }

  if (removals.length === 0) return { removals, hasInstallFailed: false };

  if (!options.dryRun) {
    await writeIntlayerDependencyUpgrades(rootDir, [], removals);
  }

  for (const { packageName, packageJsonPath } of removals) {
    const target = `${colorize(packageName, ANSIColors.BLUE)} from ${colorizePath(packageJsonPath)}`;

    logger(
      options.dryRun ? `Package to remove: ${target}` : `${v} Removed ${target}`
    );
  }

  if (options.dryRun || options.skipInstall) {
    return { removals, hasInstallFailed: false };
  }

  const installDir = findLockFileDir(rootDir) ?? rootDir;
  const packageManager = detectPackageManager(installDir);

  try {
    runPackageInstall(installDir, packageManager);
  } catch {
    logger(
      `${x} Could not update the lock file${
        relative(rootDir, installDir) ? ` of ${colorizePath(installDir)}` : ''
      }. Run ${colorize(`${packageManager} install`, ANSIColors.MAGENTA)} manually.`,
      { level: 'warn' }
    );
    return { removals, hasInstallFailed: true };
  }

  return { removals, hasInstallFailed: false };
};
