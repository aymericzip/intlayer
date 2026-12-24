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

/**
 * Why the packages were not upgraded:
 * - `versions-not-found`: no target version could be read from npm (offline,
 *   proxy, unknown dist-tag). Nothing was written.
 * - `install-failed`: the `package.json` files hold the new ranges, but the
 *   install did not complete.
 */
export type UpgradeIntlayerPackagesFailure =
  | 'versions-not-found'
  | 'install-failed';

export type UpgradeIntlayerPackagesResult = {
  /** Intlayer dependencies found in every `package.json` of the project. */
  packageJsonDependencies: PackageJsonIntlayerDependencies[];
  /** Upgrades written (or that would be written, in dry-run mode). */
  upgrades: IntlayerDependencyUpgrade[];
  /** Deprecated packages removed (or that would be, in dry-run mode). */
  removals: IntlayerDependencyRemoval[];
  /** Set when the packages could not be upgraded. */
  failure?: UpgradeIntlayerPackagesFailure;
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

  if (
    packageNames.length > 0 &&
    packageNames.every((packageName) => !targetVersions.get(packageName))
  ) {
    logger(
      `${x} Could not fetch the ${colorize(distTag, ANSIColors.MAGENTA)} version of the Intlayer packages from npm. Check your connection, your proxy and the dist-tag, then run the command again.`,
      { level: 'error' }
    );

    return {
      packageJsonDependencies,
      upgrades: [],
      removals: [],
      failure: 'versions-not-found',
    };
  }

  const upgrades = getIntlayerDependencyUpgrades(
    packageJsonDependencies,
    targetVersions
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

      await writeIntlayerDependencyUpgrades(rootDir, upgrades, removals);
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

      return {
        packageJsonDependencies,
        upgrades,
        removals,
        failure: 'install-failed',
      };
    }
  }

  return { packageJsonDependencies, upgrades, removals };
};
