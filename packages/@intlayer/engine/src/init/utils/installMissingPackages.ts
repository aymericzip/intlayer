import * as ANSIColors from '@intlayer/config/colors';
import { colorize, logger, v, x } from '@intlayer/config/logger';
import { readFileFromRoot } from './fileSystem';
import {
  detectPackageManager,
  installPackages,
  isIntlayerPackageName,
} from './packageManager';

/** Options of {@link installMissingPackages}. */
export type InstallMissingPackagesOptions = {
  /** Version to pin the Intlayer packages at (typically the running CLI version). */
  version?: string;
  /** Installs them as dev dependencies. */
  isDev?: boolean;
};

/** Colors a list of package names for the log lines. */
const formatPackageNames = (packageNames: string[]): string =>
  packageNames
    .map((packageName) => colorize(packageName, ANSIColors.MAGENTA))
    .join(', ');

/**
 * Installs the packages not yet declared in the `package.json` of `rootDir`,
 * with the package manager of the project. Intlayer packages are pinned to
 * `version` when given. A failed install logs the command to run by hand
 * instead of throwing.
 *
 * @returns The packages that were missing (attempted to install).
 */
export const installMissingPackages = async (
  rootDir: string,
  packageNames: string[],
  { version, isDev = false }: InstallMissingPackagesOptions = {}
): Promise<string[]> => {
  const packageJson = JSON.parse(
    await readFileFromRoot(rootDir, 'package.json')
  ) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const declaredDependencies = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };

  const packagesToInstall = packageNames.filter(
    (packageName) => !declaredDependencies[packageName]
  );

  if (packagesToInstall.length === 0) {
    logger(`${v} Already installed: ${formatPackageNames(packageNames)}`);
    return [];
  }

  const packageSpecifiers = packagesToInstall.map((packageName) =>
    version && isIntlayerPackageName(packageName)
      ? `${packageName}@${version}`
      : packageName
  );

  try {
    installPackages(
      rootDir,
      packageSpecifiers,
      detectPackageManager(rootDir),
      isDev
    );
    logger(`${v} Installed: ${formatPackageNames(packagesToInstall)}`);
  } catch {
    logger(
      `${x} Failed to install ${formatPackageNames(packagesToInstall)}. Please install manually: ${packageSpecifiers.join(' ')}`,
      { level: 'warn' }
    );
  }

  return packagesToInstall;
};
