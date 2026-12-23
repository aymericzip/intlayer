import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizePath, logger, v, x } from '@intlayer/config/logger';
import {
  detectPackageManager,
  fetchLatestPackageVersion,
  findLockFileDir,
  getIntlayerDependencyRemovals,
  getIntlayerDependencyUpgrades,
  type IntlayerDependencyRemoval,
  type IntlayerDependencyUpgrade,
  isDeprecatedIntlayerPackage,
  isDistTag,
  listIntlayerDependencies,
  type PackageJsonIntlayerDependencies,
  runPackageInstall,
  writeIntlayerDependencyUpgrades,
} from './utils';

export type UpgradeIntlayerPackagesOptions = {
  /** List the Intlayer packages and their target version without upgrading. */
  dryRun?: boolean;
  /**
   * npm dist-tag to upgrade to (e.g. `canary`).
   * @default 'latest'
   */
  distTag?: string;
};

export type UpgradeIntlayerPackagesResult = {
  /** Intlayer dependencies found in every `package.json` of the project. */
  packageJsonDependencies: PackageJsonIntlayerDependencies[];
  /** Upgrades written (or that would be written, in dry-run mode). */
  upgrades: IntlayerDependencyUpgrade[];
  /** Deprecated packages removed (or that would be, in dry-run mode). */
  removals: IntlayerDependencyRemoval[];
};

/**
 * Lists the Intlayer packages of every `package.json` of the project
 * (monorepo workspaces included), rewrites their ranges to the version of the
 * given dist-tag, removes the deprecated packages, then runs a single install
 * from the root.
 */
export const upgradeIntlayerPackages = async (
  rootDir: string,
  options?: UpgradeIntlayerPackagesOptions
): Promise<UpgradeIntlayerPackagesResult> => {
  const distTag = options?.distTag ?? 'latest';
  const packageJsonDependencies = await listIntlayerDependencies(rootDir);

  if (packageJsonDependencies.length === 0) {
    logger(`${x} No Intlayer package found in the project.`, {
      level: 'warn',
    });
    return { packageJsonDependencies, upgrades: [], removals: [] };
  }

  const removals = getIntlayerDependencyRemovals(packageJsonDependencies);

  const packageNames = [
    ...new Set(
      packageJsonDependencies.flatMap(({ dependencies }) =>
        dependencies.map(({ packageName }) => packageName)
      )
    ),
  ].filter((packageName) => !isDeprecatedIntlayerPackage(packageName));

  const targetVersions = new Map(
    await Promise.all(
      packageNames.map(
        async (packageName) =>
          [
            packageName,
            await fetchLatestPackageVersion(packageName, { distTag }),
          ] as const
      )
    )
  );

  const upgrades = getIntlayerDependencyUpgrades(
    packageJsonDependencies,
    targetVersions,
    distTag
  );

  logger(colorize('Intlayer packages:', ANSIColors.CYAN));

  for (const { packageJsonPath, dependencies } of packageJsonDependencies) {
    logger(`  ${colorizePath(packageJsonPath)}`);

    for (const { packageName, currentRange } of dependencies) {
      if (isDeprecatedIntlayerPackage(packageName)) {
        logger(
          `    ${colorize(packageName, ANSIColors.MAGENTA)} ${currentRange} → ${colorize('removed (deprecated)', ANSIColors.YELLOW)}`
        );
        continue;
      }

      const upgrade = upgrades.find(
        (candidate) =>
          candidate.packageJsonPath === packageJsonPath &&
          candidate.packageName === packageName
      );
      const status = upgrade
        ? `${currentRange} → ${colorize(upgrade.nextRange, ANSIColors.GREEN)}`
        : targetVersions.get(packageName)
          ? colorize(`${currentRange} (${distTag})`, ANSIColors.GREY)
          : colorize(
              `${currentRange} (could not fetch the ${distTag} version)`,
              ANSIColors.YELLOW
            );

      logger(`    ${colorize(packageName, ANSIColors.MAGENTA)} ${status}`);
    }
  }

  const formatDependencyCount = (count: number, qualifier = ''): string =>
    `${count} ${qualifier}Intlayer ${count > 1 ? 'dependencies' : 'dependency'}`;

  if (upgrades.length === 0 && removals.length === 0) {
    logger(`${v} Intlayer dependencies are up to date`);
  } else if (options?.dryRun) {
    const pendingChanges = [
      ...(upgrades.length > 0
        ? [
            `${formatDependencyCount(upgrades.length)} can be upgraded to ${distTag}`,
          ]
        : []),
      ...(removals.length > 0
        ? [
            `${formatDependencyCount(removals.length, 'deprecated ')} can be removed`,
          ]
        : []),
    ];

    logger(
      `${pendingChanges.join(', ')}. Run without ${colorize('--dry-run', ANSIColors.MAGENTA)} to apply.`
    );
  } else {
    // Install from the workspace root (nearest lock file), with the package
    // manager that owns it, so the lock file is updated in place.
    const installDir = findLockFileDir(rootDir) ?? rootDir;
    const packageManager = detectPackageManager(installDir);

    try {
      logger(colorize(`Running ${packageManager} install...`, ANSIColors.CYAN));

      if (upgrades.some(({ nextRange }) => isDistTag(nextRange))) {
        // A lock file keeps the version it resolved a dist-tag to: the exact
        // version is installed first, so that the tag written back resolves to it
        await writeIntlayerDependencyUpgrades(
          rootDir,
          upgrades.map((upgrade) => ({
            ...upgrade,
            nextRange: isDistTag(upgrade.nextRange)
              ? upgrade.nextVersion
              : upgrade.nextRange,
          })),
          removals
        );

        try {
          runPackageInstall(installDir, packageManager);
        } finally {
          await writeIntlayerDependencyUpgrades(rootDir, upgrades);
        }
      } else {
        await writeIntlayerDependencyUpgrades(rootDir, upgrades, removals);
      }

      runPackageInstall(installDir, packageManager);

      if (upgrades.length > 0) {
        logger(
          `${v} Upgraded ${formatDependencyCount(upgrades.length)} to ${distTag}`
        );
      }
      if (removals.length > 0) {
        logger(
          `${v} Removed ${formatDependencyCount(removals.length, 'deprecated ')}`
        );
      }
    } catch {
      logger(
        `${x} Failed to upgrade the Intlayer packages. Run ${colorize(`${packageManager} install`, ANSIColors.MAGENTA)} manually.`,
        { level: 'warn' }
      );
    }
  }

  return { packageJsonDependencies, upgrades, removals };
};
