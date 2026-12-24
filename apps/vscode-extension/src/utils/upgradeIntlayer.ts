import { basename } from 'node:path';
import { findLockFileDir } from '@intlayer/engine/cli';
import {
  env,
  ShellExecution,
  Task,
  TaskScope,
  tasks,
  Uri,
  window,
} from 'vscode';
import { getInstalledIntlayerVersion } from './getInstalledIntlayerVersion';
import {
  getIntlayerCliCommand,
  type IntlayerCliCommandOptions,
} from './runIntlayerCli';

const RELEASE_NOTES_URL = 'https://intlayer.org/doc/releases';

/** Oldest major version with release notes. */
const FIRST_DOCUMENTED_MAJOR = 6;

/** Label of the action opening the migration guides. */
export const MIGRATION_GUIDE_ACTION = 'Migration guide';

/** Major of a version or range (`^9.8.1` → `9`), `undefined` when unreadable. */
export const getMajorVersion = (version: string): number | undefined => {
  const major = version.match(/\d+/)?.[0];

  return major === undefined ? undefined : Number(major);
};

/** Number of major versions between two versions, `0` when none is crossed. */
export const countMajorsBehind = (
  installedVersion: string,
  targetVersion: string
): number => {
  const installedMajor = getMajorVersion(installedVersion);
  const targetMajor = getMajorVersion(targetVersion);

  return installedMajor === undefined || targetMajor === undefined
    ? 0
    : Math.max(0, targetMajor - installedMajor);
};

/**
 * npm dist-tag matching a version: its pre-release name
 * (`10.0.0-canary.0` → `canary`), else `latest`.
 */
export const getDistTag = (version: string): string =>
  version.match(/^[\d.]+-([a-z]+)/i)?.[1] ?? 'latest';

/**
 * `intlayer upgrade` options. Runs the CLI of the target dist-tag, not the
 * installed one: only the new CLI knows how to migrate the configuration and
 * the content files to its own major version.
 */
export const getUpgradeCliOptions = (
  distTag: string
): IntlayerCliCommandOptions => ({
  args: ['upgrade', ...(distTag === 'latest' ? [] : ['--tag', distTag])],
  remote: true,
  version: distTag,
});

/** A page of the documentation describing the migration to a major version. */
export type MigrationGuide = {
  label: string;
  url: string;
};

/** Migration guides to follow, one per major version crossed, oldest first. */
export const getMigrationGuides = (
  installedVersion: string,
  targetVersion: string
): MigrationGuide[] => {
  const targetMajor = getMajorVersion(targetVersion) ?? FIRST_DOCUMENTED_MAJOR;
  const firstMajor = Math.min(
    targetMajor,
    Math.max(
      FIRST_DOCUMENTED_MAJOR,
      (getMajorVersion(installedVersion) ?? targetMajor) + 1
    )
  );

  return Array.from({ length: targetMajor - firstMajor + 1 }, (_, index) => {
    const major = firstMajor + index;

    return {
      label: `Migrate to Intlayer v${major}`,
      url: `${RELEASE_NOTES_URL}/v${major}`,
    };
  });
};

/** Opens the migration guide, or lets the user pick when several apply. */
export const openMigrationGuide = async (
  installedVersion: string,
  targetVersion: string
): Promise<void> => {
  const guides = getMigrationGuides(installedVersion, targetVersion);
  const selectedGuide =
    guides.length > 1
      ? await window.showQuickPick(
          guides.map((guide) => ({ ...guide, detail: guide.url })),
          { placeHolder: 'Follow these guides in order, oldest first' }
        )
      : guides[0];

  if (selectedGuide) await env.openExternal(Uri.parse(selectedGuide.url));
};

/**
 * Directories to run `intlayer upgrade` from: the workspace root of each
 * project, once, so the packages of a monorepo are upgraded together.
 */
export const getUpgradeDirectories = (projectDirs: string[]): string[] => [
  ...new Set(
    projectDirs.map((projectDir) => findLockFileDir(projectDir) ?? projectDir)
  ),
];

/** Runs a shell command in a task terminal and resolves to its exit code. */
const runTask = async (
  name: string,
  command: string,
  directory: string
): Promise<number | undefined> => {
  const task = new Task(
    // The directory keeps the tasks of several projects distinct
    { type: 'intlayer-upgrade', directory },
    TaskScope.Workspace,
    name,
    'Intlayer',
    new ShellExecution(command, { cwd: directory })
  );

  return new Promise((resolve, reject) => {
    const listener = tasks.onDidEndTaskProcess(({ execution, exitCode }) => {
      if (execution.task.definition.directory !== directory) return;

      listener.dispose();
      resolve(exitCode);
    });

    tasks.executeTask(task).then(undefined, (error: unknown) => {
      listener.dispose();
      reject(error);
    });
  });
};

export type UpgradeResult = {
  /** Version installed before the upgrade. */
  previousVersion: string;
  /** Version installed after the upgrade, if any. */
  currentVersion: string | undefined;
  /** Version the upgrade was aiming at. */
  targetVersion: string;
  exitCode: number;
};

/**
 * Text of the warning to show after an upgrade, `undefined` when it went well:
 * the command failed, the packages are still on an older major version, or the
 * project skipped major versions the command does not migrate from.
 */
export const getUpgradeWarning = ({
  previousVersion,
  currentVersion,
  targetVersion,
  exitCode,
}: UpgradeResult): string | undefined => {
  if (
    exitCode !== 0 ||
    !currentVersion ||
    countMajorsBehind(currentVersion, targetVersion) > 0
  ) {
    return `The upgrade from Intlayer ${previousVersion} did not complete. Check the terminal output, or follow the migration guide to upgrade by hand.`;
  }

  if (countMajorsBehind(previousVersion, targetVersion) > 1) {
    return `Intlayer was upgraded from ${previousVersion} to ${currentVersion}. The command only migrates files from the previous major version: follow the migration guides for the older changes.`;
  }

  return undefined;
};

/**
 * Runs `intlayer upgrade` in a terminal, then points to the migration guides
 * when the project could not be fully migrated.
 *
 * Runs from the workspace root of the project: a monorepo upgraded package by
 * package would mix two major versions.
 *
 * @param projectDir - Project to upgrade, whose installed version is checked.
 * @param targetVersion - Version to align with; its dist-tag is installed.
 */
export const upgradeIntlayer = async (
  projectDir: string,
  targetVersion: string
): Promise<void> => {
  const [directory = projectDir] = getUpgradeDirectories([projectDir]);
  const previousVersion = getInstalledIntlayerVersion(projectDir);
  const exitCode = await runTask(
    `Intlayer upgrade (${basename(directory)})`,
    getIntlayerCliCommand(
      directory,
      getUpgradeCliOptions(getDistTag(targetVersion))
    ),
    directory
  );

  // No exit code: the user closed the terminal
  if (exitCode === undefined || !previousVersion) return;

  const warning = getUpgradeWarning({
    previousVersion,
    currentVersion: getInstalledIntlayerVersion(projectDir),
    targetVersion,
    exitCode,
  });

  if (!warning) return;

  const selectedAction = await window.showWarningMessage(
    warning,
    MIGRATION_GUIDE_ACTION
  );

  if (selectedAction === MIGRATION_GUIDE_ACTION) {
    await openMigrationGuide(previousVersion, targetVersion);
  }
};
