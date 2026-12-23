import { basename } from 'node:path';
import { compareVersions } from '@intlayer/config/utils';
import { type ExtensionContext, window } from 'vscode';
import { findAllProjectRoots } from '../utils/findProjectRoot';
import { getInstalledIntlayerVersion } from '../utils/getInstalledIntlayerVersion';
import {
  countMajorsBehind,
  getMajorVersion,
  getUpgradeDirectories,
  MIGRATION_GUIDE_ACTION,
  openMigrationGuide,
  upgradeIntlayer,
} from '../utils/upgradeIntlayer';

/**
 * Workspace state key holding the extension version the user dismissed the
 * suggestion for, so the next extension release suggests it again.
 */
const DISMISSED_VERSION_STATE_KEY = 'intlayer.upgradePrompt.dismissedVersion';

/** A workspace project whose `intlayer` package is older than the extension. */
export type OutdatedIntlayerProject = {
  projectDir: string;
  installedVersion: string;
};

/** Reduces a version to its `major.minor.patch` core (drops `-canary.1`…). */
const getVersionCore = (version: string): string => version.split(/[-+]/)[0];

/** Whether the installed `intlayer` version is lower than the extension's. */
export const isIntlayerVersionOutdated = (
  installedVersion: string,
  extensionVersion: string
): boolean =>
  compareVersions(
    getVersionCore(installedVersion),
    '<',
    getVersionCore(extensionVersion)
  );

/** Lists the projects whose installed `intlayer` is older than the extension. */
export const findOutdatedIntlayerProjects = (
  projectDirs: string[],
  extensionVersion: string
): OutdatedIntlayerProject[] =>
  projectDirs.flatMap((projectDir) => {
    const installedVersion = getInstalledIntlayerVersion(projectDir);

    return installedVersion &&
      isIntlayerVersionOutdated(installedVersion, extensionVersion)
      ? [{ projectDir, installedVersion }]
      : [];
  });

/** The project with the oldest `intlayer`, which has the most to migrate. */
export const getOldestProject = (
  outdatedProjects: OutdatedIntlayerProject[]
): OutdatedIntlayerProject =>
  outdatedProjects.reduce((oldest, project) =>
    isIntlayerVersionOutdated(project.installedVersion, oldest.installedVersion)
      ? project
      : oldest
  );

/**
 * Builds the notification text for the outdated projects. A project on an
 * older major version is incompatible with the extension, not just outdated.
 */
export const getUpgradePromptMessage = (
  outdatedProjects: OutdatedIntlayerProject[],
  extensionVersion: string
): string => {
  const { installedVersion } = getOldestProject(outdatedProjects);
  const majorsBehind = countMajorsBehind(installedVersion, extensionVersion);
  const subject =
    outdatedProjects.length === 1
      ? `"${basename(outdatedProjects[0].projectDir)}" uses Intlayer ${installedVersion}`
      : `${outdatedProjects.length} projects use an Intlayer version (oldest: ${installedVersion})`;

  if (majorsBehind === 0) {
    return `${subject}, older than the Intlayer extension (${extensionVersion}). Run \`intlayer upgrade\` to keep the packages and the extension aligned.`;
  }

  const extensionMajor = getMajorVersion(extensionVersion);
  const incompatibility = `${subject}, which is not compatible with the Intlayer extension v${extensionMajor}: the content file format, the configuration and the language server changed, so navigation, diagnostics and commands may not work as expected.`;

  return majorsBehind === 1
    ? `${incompatibility} Run \`intlayer upgrade\` to upgrade the packages and migrate the configuration and content files.`
    : `${incompatibility} \`intlayer upgrade\` only migrates files from the previous major version: follow the migration guides for the older changes.`;
};

/**
 * Suggests running `intlayer upgrade` when a workspace project has an
 * `intlayer` package older than the extension, unless the user dismissed it
 * for this extension version.
 */
export const promptIntlayerUpgrade = async (
  context: ExtensionContext
): Promise<void> => {
  const extensionVersion: string = context.extension.packageJSON.version;

  if (
    context.workspaceState.get<string>(DISMISSED_VERSION_STATE_KEY) ===
    extensionVersion
  ) {
    return;
  }

  const outdatedProjects = findOutdatedIntlayerProjects(
    await findAllProjectRoots(),
    extensionVersion
  );

  if (outdatedProjects.length === 0) return;

  const { installedVersion } = getOldestProject(outdatedProjects);
  const majorsBehind = countMajorsBehind(installedVersion, extensionVersion);
  const message = getUpgradePromptMessage(outdatedProjects, extensionVersion);
  const upgradeAction = 'Run intlayer upgrade';
  const dismissAction = "Don't ask again";

  const selectedAction =
    majorsBehind === 0
      ? await window.showInformationMessage(
          message,
          upgradeAction,
          dismissAction
        )
      : await window.showWarningMessage(
          message,
          // The guides come first when the command cannot migrate everything
          ...(majorsBehind === 1
            ? [upgradeAction, MIGRATION_GUIDE_ACTION]
            : [MIGRATION_GUIDE_ACTION, upgradeAction]),
          dismissAction
        );

  if (selectedAction === upgradeAction) {
    await Promise.all(
      getUpgradeDirectories(
        outdatedProjects.map(({ projectDir }) => projectDir)
      ).map((directory) => {
        const { projectDir } = getOldestProject(
          outdatedProjects.filter(
            (project) =>
              getUpgradeDirectories([project.projectDir])[0] === directory
          )
        );

        return upgradeIntlayer(directory, extensionVersion, projectDir);
      })
    );
  } else if (selectedAction === MIGRATION_GUIDE_ACTION) {
    await openMigrationGuide(installedVersion, extensionVersion);
  } else if (selectedAction === dismissAction) {
    await context.workspaceState.update(
      DISMISSED_VERSION_STATE_KEY,
      extensionVersion
    );
  }
};
