import { relative, resolve } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizePath, logger, v, x } from '@intlayer/config/logger';
import { pauseConfigurationValidation } from '@intlayer/config/node';
import {
  initIntlayer,
  type MigrateConfigFileResult,
  type MigrateContentDeclarationsResult,
  migrateConfigFiles,
  migrateContentDeclarations,
  removeUnusedSyncPlugins,
  type UpgradeIntlayerPackagesOptions,
  type UpgradeIntlayerPackagesResult,
  upgradeIntlayerPackages,
  upgradeMCPConfigs,
  upgradeSkills,
} from '@intlayer/engine/cli';
import { findProjectRoot, getInitOptionsForSteps, type InitStep } from './init';

export type UpgradeOptions = UpgradeIntlayerPackagesOptions & {
  /** Skip installing / wiring `eslint-plugin-intlayer`. */
  noEslint?: boolean;
  /** Skip installing / wiring `prettier-plugin-intlayer`. */
  noPrettier?: boolean;
};

/** Changes of the v9 → v10 migration that the command cannot make. */
export const V10_MANUAL_CHANGES_DOC_URL =
  'https://intlayer.org/doc/releases/v10#changes-to-make-by-hand';

/** Major of a range or version (`^9.5.0` → `9`), `NaN` when unreadable. */
const getMajorVersion = (range: string): number =>
  Number.parseInt(range.replace(/^[^\d]*/, ''), 10);

/**
 * Whether the run moved the project from v9 to v10: a package upgraded across
 * the major, a configuration file migrated or content files converted.
 */
const isV10Migration = (
  packagesResult: UpgradeIntlayerPackagesResult | undefined,
  configResults: MigrateConfigFileResult[] | undefined,
  contentResult: MigrateContentDeclarationsResult | undefined
): boolean =>
  (packagesResult?.upgrades ?? []).some(
    ({ currentRange, nextRange }) =>
      getMajorVersion(currentRange) < 10 && getMajorVersion(nextRange) >= 10
  ) ||
  (configResults ?? []).some(({ movedKeys }) => movedKeys.length > 0) ||
  (contentResult?.convertedFilePaths.length ?? 0) > 0 ||
  (contentResult?.scriptNodes.length ?? 0) > 0;

/** Points to the changes of the v10 migration left to the user. */
const logMigrationGuide = (hasInstallFailed: boolean): void => {
  const guide = `Read ${colorize(V10_MANUAL_CHANGES_DOC_URL, ANSIColors.BLUE)} for the changes to make by hand`;

  if (hasInstallFailed) {
    logger(
      `${x} The project files are in the Intlayer v10 format, but the packages are not installed: install them before starting the project. ${guide}`,
      { level: 'warn' }
    );
    return;
  }

  logger(`Upgraded to Intlayer v10. ${guide}`);
};

/** Refreshes the installed Intlayer skills, or lists the outdated ones. */
const upgradeInstalledSkills = async (
  root: string,
  dryRun: boolean | undefined
): Promise<void> => {
  const {
    installedSkillDirectories,
    outdatedSkillDirectories,
    failedReferenceUrls,
  } = await upgradeSkills(root, { dryRun });

  if (installedSkillDirectories.length === 0) return;

  for (const skillDirectory of outdatedSkillDirectories) {
    const skillPath = colorizePath(relative(root, skillDirectory));

    logger(
      dryRun
        ? `Intlayer skill to upgrade: ${skillPath}`
        : `${v} Upgraded the Intlayer skill ${skillPath}`
    );
  }

  if (failedReferenceUrls.length > 0) {
    logger(
      `${x} Could not download ${failedReferenceUrls.length} documentation pages used by the Intlayer skills. Run the command again to refresh them.`,
      { level: 'warn' }
    );
  } else if (outdatedSkillDirectories.length === 0) {
    logger(`${v} Intlayer skills are up to date`);
  }
};

/**
 * Upgrades every Intlayer package of the project (framework integrations,
 * `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`,
 * `@intlayer/mcp`…) to the given dist-tag, removes the deprecated ones, then
 * brings the tooling around them up to date: configuration files migrated to the current keys and
 * content files to the `$` content syntax (every workspace of a monorepo
 * included), sync plugins converted to content rules uninstalled, lint / Prettier plugins installed and registered when the project lints or formats,
 * MCP entries pointed at the same dist-tag, and installed Intlayer skills refreshed.
 *
 * Stops before writing any file when the target versions cannot be fetched.
 * Exits with code 1 when the packages could not be upgraded.
 */
export const upgrade = async (
  projectRoot?: string,
  options?: UpgradeOptions
) => {
  const root = findProjectRoot(
    projectRoot ? resolve(projectRoot) : process.cwd()
  );
  const distTag = options?.distTag ?? 'latest';

  const packagesResult = await upgradeIntlayerPackages(root, options);
  let hasInstallFailed = packagesResult?.failure === 'install-failed';

  if (packagesResult?.failure) process.exitCode = 1;

  // Files in the new format would break a project left on the old packages
  if (packagesResult?.failure === 'versions-not-found') return;

  const configResults = await migrateConfigFiles(root, {
    dryRun: options?.dryRun,
  });

  // Sync plugins converted to content rules
  const syncPluginsResult = await removeUnusedSyncPlugins(root, configResults, {
    dryRun: options?.dryRun,
    skipInstall: hasInstallFailed,
  });

  if (syncPluginsResult.hasInstallFailed) {
    hasInstallFailed = true;
    process.exitCode = 1;
  }

  // The issues left after the migration are reported by the next steps
  pauseConfigurationValidation(false);

  // v9 content nodes (`nodeType`) → `$` syntax, in every workspace
  const contentResult = await migrateContentDeclarations(root, {
    dryRun: options?.dryRun,
  });

  const shouldReadMigrationGuide = isV10Migration(
    packagesResult,
    configResults,
    contentResult
  );

  if (options?.dryRun) {
    await upgradeInstalledSkills(root, true);
    if (shouldReadMigrationGuide) logMigrationGuide(hasInstallFailed);
    return;
  }

  const toolingSteps: InitStep[] = [
    ...(options?.noEslint ? [] : (['eslint'] as const)),
    ...(options?.noPrettier ? [] : (['prettier'] as const)),
  ];

  if (toolingSteps.length > 0) {
    await initIntlayer(
      root,
      getInitOptionsForSteps(toolingSteps, {
        // Missing plugins are installed at the dist-tag being upgraded to.
        upgradeToVersion: distTag,
        skipFinalMessage: true,
      })
    );
  }

  const updatedMCPConfigPaths = await upgradeMCPConfigs(root, distTag);

  for (const configPath of updatedMCPConfigPaths) {
    logger(
      `${v} Pointed the Intlayer MCP server of ${colorizePath(configPath)} at ${colorizePath(`@intlayer/mcp@${distTag}`, ANSIColors.MAGENTA)}`
    );
  }

  await upgradeInstalledSkills(root, false);

  if (shouldReadMigrationGuide) logMigrationGuide(hasInstallFailed);
};
