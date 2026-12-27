import { posix } from 'node:path';
import { configurationFilesCandidates } from '@intlayer/config/node';
import {
  type CIPipelineOptions,
  isVersionedPackageManager,
  LOCK_FILE_PACKAGE_MANAGERS,
  PACKAGE_MANAGERS,
  type PackageManager,
} from '@intlayer/engine/cli';

export type WorkflowContext = {
  packageManager: PackageManager;
  options: CIPipelineOptions;
};

type PackageManifest = { packageManager?: unknown; workspaces?: unknown };

/** Reads a file of the repository, `null` when it does not exist. */
export type ReadRepositoryFile = (path: string) => Promise<string | null>;

const IGNORED_DIRECTORIES = ['node_modules', 'dist', 'build', '.next'];

/** Whether the path is an Intlayer configuration file of the repository. */
export const isIntlayerConfigPath = (path: string): boolean =>
  (configurationFilesCandidates as readonly string[]).includes(
    posix.basename(path)
  ) &&
  !path.split('/').some((directory) => IGNORED_DIRECTORIES.includes(directory));

const readManifest = async (
  readFile: ReadRepositoryFile,
  path: string
): Promise<PackageManifest> => {
  try {
    return JSON.parse((await readFile(path)) ?? '{}') as PackageManifest;
  } catch {
    return {};
  }
};

const detectPackageManager = (
  paths: ReadonlySet<string>,
  directory: string,
  manifest: PackageManifest
): PackageManager => {
  const lockFile = LOCK_FILE_PACKAGE_MANAGERS.find(([fileName]) =>
    paths.has(posix.join(directory, fileName))
  );

  if (lockFile) return lockFile[1];

  const declaredName =
    typeof manifest.packageManager === 'string'
      ? manifest.packageManager.split('@')[0]
      : undefined;

  return PACKAGE_MANAGERS.find((name) => name === declaredName) ?? 'npm';
};

/** Describes how the dependencies of a directory can be installed. */
const getInstallOptions = (
  paths: ReadonlySet<string>,
  directory: string,
  { packageManager }: PackageManifest
): Pick<CIPipelineOptions, 'hasLockFile' | 'hasPackageManagerVersion'> => ({
  hasLockFile: LOCK_FILE_PACKAGE_MANAGERS.some(([fileName]) =>
    paths.has(posix.join(directory, fileName))
  ),
  hasPackageManagerVersion: isVersionedPackageManager(packageManager),
});

/**
 * Resolves how the workflows run in a repository, from its file list. Follows
 * the rules of `resolveCIPipelinesContext` (`intlayer init ci`), which needs a
 * checkout.
 *
 * @returns `null` when the repository has no Intlayer configuration.
 */
export const resolveWorkflowContext = async (
  repositoryPaths: readonly string[],
  readFile: ReadRepositoryFile
): Promise<WorkflowContext | null> => {
  const paths = new Set(repositoryPaths);
  const projectDirectories = [
    ...new Set(repositoryPaths.filter(isIntlayerConfigPath).map(posix.dirname)),
  ];
  const [firstProjectDirectory] = projectDirectories;

  if (firstProjectDirectory === undefined) return null;

  // Nested project without a root manifest: everything runs inside it
  if (!paths.has('package.json') && !projectDirectories.includes('.')) {
    const manifest = await readManifest(
      readFile,
      posix.join(firstProjectDirectory, 'package.json')
    );

    return {
      packageManager: detectPackageManager(
        paths,
        firstProjectDirectory,
        manifest
      ),
      options: {
        workingDirectory: firstProjectDirectory,
        ...getInstallOptions(paths, firstProjectDirectory, manifest),
      },
    };
  }

  const rootManifest = await readManifest(readFile, 'package.json');

  return {
    packageManager: detectPackageManager(paths, '.', rootManifest),
    options: {
      isMonorepo:
        !projectDirectories.includes('.') ||
        projectDirectories.length > 1 ||
        Boolean(rootManifest.workspaces) ||
        paths.has('pnpm-workspace.yaml'),
      ...getInstallOptions(paths, '.', rootManifest),
    },
  };
};
