import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import fg from 'fast-glob';
import { isIntlayerPackageName } from './packageManager';

/** Dependency fields of a `package.json` scanned for Intlayer packages. */
const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies'] as const;

/**
 * Published packages removed from Intlayer: they have no version matching the
 * current packages, and their code now ships with `intlayer` (`@intlayer/cli`,
 * `@intlayer/engine`, `@intlayer/entry`…). Upgrading a project removes them.
 */
const DEPRECATED_INTLAYER_PACKAGES: ReadonlySet<string> = new Set([
  '@intlayer/chokidar',
  '@intlayer/db-functions-entry',
  '@intlayer/dictionaries-entry',
  '@intlayer/dynamic-dictionaries-entry',
  '@intlayer/editor-react',
  '@intlayer/fetch-dictionaries-entry',
  '@intlayer/mask-dictionaries-entry',
  '@intlayer/remote-dictionaries-entry',
  '@intlayer/svelte-transformer',
  '@intlayer/unmerged-dictionaries-entry',
  '@intlayer/vue-transformer',
  'intlayer-cli',
]);

/** Whether a package was removed from Intlayer and must be uninstalled. */
export const isDeprecatedIntlayerPackage = (packageName: string): boolean =>
  DEPRECATED_INTLAYER_PACKAGES.has(packageName);

type DependencyField = (typeof DEPENDENCY_FIELDS)[number];

/** An Intlayer dependency declared in one of the project's `package.json`. */
export type IntlayerDependency = {
  /** Package name, e.g. `next-intlayer`. */
  packageName: string;
  /** Field the dependency is declared in. */
  dependencyField: DependencyField;
  /** Declared version range, e.g. `^9.5.0`. */
  currentRange: string;
  /**
   * Version found in `node_modules`, read for the dependencies declared with a
   * dist-tag: the tag alone does not tell which version is installed.
   */
  installedVersion?: string;
};

/** Intlayer dependencies of one `package.json`. */
export type PackageJsonIntlayerDependencies = {
  /** Path of the `package.json`, relative to the project root. */
  packageJsonPath: string;
  dependencies: IntlayerDependency[];
};

/** A dependency range rewritten to the latest published version. */
export type IntlayerDependencyUpgrade = IntlayerDependency & {
  packageJsonPath: string;
  /** Range written back to the `package.json`, e.g. `^9.5.7`. */
  nextRange: string;
  /** Version the dist-tag points to, e.g. `9.5.7`. */
  nextVersion: string;
};

/** A deprecated dependency to remove from its `package.json`. */
export type IntlayerDependencyRemoval = IntlayerDependency & {
  packageJsonPath: string;
};

/** Whether a range is an npm dist-tag (`latest`, `canary`). */
export const isDistTag = (range: string): boolean =>
  /^(?!v?\d|x$)[a-z][\w.-]*$/i.test(range.trim());

/**
 * Ranges that do not point to the registry (monorepo workspaces, local links,
 * aliases, catalogs, git…). They are managed by the user and never rewritten.
 */
const isRegistryRange = (range: string): boolean =>
  /^[\^~]?\d/.test(range.trim()) || isDistTag(range);

/**
 * Lists every `package.json` of the project (root first), skipping
 * `node_modules` and build outputs.
 */
export const findPackageJsonFiles = async (
  rootDir: string
): Promise<string[]> => {
  const packageJsonFiles = await fg('**/package.json', {
    cwd: rootDir,
    ignore: [...EXCLUDED_PATHS, '**/.git/**'],
  });

  return packageJsonFiles.sort((first, second) =>
    first === 'package.json'
      ? -1
      : second === 'package.json'
        ? 1
        : first.localeCompare(second)
  );
};

/**
 * Lists the Intlayer packages (`intlayer`, `@intlayer/*`, `*-intlayer`,
 * `intlayer-*`) declared with a registry range in a parsed `package.json`.
 */
export const getIntlayerDependencies = (
  packageJson: Partial<Record<DependencyField, Record<string, string>>>
): IntlayerDependency[] =>
  DEPENDENCY_FIELDS.flatMap((dependencyField) =>
    Object.entries(packageJson[dependencyField] ?? {})
      .filter(
        ([packageName, range]) =>
          isIntlayerPackageName(packageName) && isRegistryRange(range)
      )
      .map(([packageName, currentRange]) => ({
        packageName,
        dependencyField,
        currentRange,
      }))
  );

/**
 * Reads the version of a package installed next to a `package.json`, or at the
 * project root (hoisted workspaces).
 */
const readInstalledVersion = async (
  directories: string[],
  packageName: string
): Promise<string | undefined> => {
  for (const directory of directories) {
    try {
      const { version } = JSON.parse(
        await readFile(
          join(directory, 'node_modules', packageName, 'package.json'),
          'utf8'
        )
      ) as { version?: string };
      return version;
    } catch {
      // Not installed there
    }
  }
  return undefined;
};

/** Lists the Intlayer dependencies of every `package.json` of the project. */
export const listIntlayerDependencies = async (
  rootDir: string
): Promise<PackageJsonIntlayerDependencies[]> => {
  const packageJsonPaths = await findPackageJsonFiles(rootDir);

  const results = await Promise.all(
    packageJsonPaths.map(async (packageJsonPath) => {
      try {
        const packageJson = JSON.parse(
          await readFile(join(rootDir, packageJsonPath), 'utf8')
        );
        const directories = [join(rootDir, dirname(packageJsonPath)), rootDir];
        const dependencies = await Promise.all(
          getIntlayerDependencies(packageJson).map(async (dependency) =>
            isDistTag(dependency.currentRange)
              ? {
                  ...dependency,
                  installedVersion: await readInstalledVersion(
                    directories,
                    dependency.packageName
                  ),
                }
              : dependency
          )
        );
        return { packageJsonPath, dependencies };
      } catch {
        return { packageJsonPath, dependencies: [] };
      }
    })
  );

  return results.filter(({ dependencies }) => dependencies.length > 0);
};

/**
 * Fetches the version a dist-tag (`latest` by default) of a package points to
 * on the npm registry. Resolves to `null` when the registry cannot be reached,
 * the package is not published or the dist-tag does not exist.
 */
export const fetchLatestPackageVersion = async (
  packageName: string,
  {
    distTag = 'latest',
    registryUrl = 'https://registry.npmjs.org',
  }: { distTag?: string; registryUrl?: string } = {}
): Promise<string | null> => {
  try {
    const response = await fetch(
      `${registryUrl}/${packageName.replace('/', '%2F')}/${encodeURIComponent(distTag)}`,
      { signal: AbortSignal.timeout(10_000) }
    );
    if (!response.ok) return null;

    const { version } = (await response.json()) as { version?: unknown };
    return typeof version === 'string' ? version : null;
  } catch {
    return null;
  }
};

/**
 * Keeps the range operator (`^`, `~` or none) of `currentRange` and points it
 * to `version`. A dist-tag is replaced with the target dist-tag, so that the
 * project keeps following a tag.
 *
 * @example toRange('^9.0.0', '9.5.7') // '^9.5.7'
 * @example toRange('latest', '10.0.0-canary.0', 'canary') // 'canary'
 */
export const toRange = (
  currentRange: string,
  version: string,
  distTag = 'latest'
): string =>
  isDistTag(currentRange)
    ? distTag
    : `${currentRange.trim().match(/^[\^~]/)?.[0] ?? ''}${version}`;

/**
 * Computes the upgrades bringing every listed dependency to its latest version.
 * Dependencies already on the latest version, or whose latest version could not
 * be fetched, are left out.
 */
export const getIntlayerDependencyUpgrades = (
  packageJsonDependencies: PackageJsonIntlayerDependencies[],
  latestVersions: Map<string, string | null>,
  distTag = 'latest'
): IntlayerDependencyUpgrade[] =>
  packageJsonDependencies.flatMap(({ packageJsonPath, dependencies }) =>
    dependencies.flatMap((dependency) => {
      const latestVersion = latestVersions.get(dependency.packageName);

      if (!latestVersion) return [];

      const nextRange = toRange(
        dependency.currentRange,
        latestVersion,
        distTag
      );

      // Compared in full: `10.0.0-canary.0` is behind `10.0.0`
      const isUpToDate =
        nextRange === dependency.currentRange.trim() &&
        (!isDistTag(nextRange) ||
          dependency.installedVersion === latestVersion);

      if (isUpToDate) return [];

      return [
        {
          ...dependency,
          packageJsonPath,
          nextRange,
          nextVersion: latestVersion,
        },
      ];
    })
  );

/** Lists the deprecated packages to remove from every `package.json`. */
export const getIntlayerDependencyRemovals = (
  packageJsonDependencies: PackageJsonIntlayerDependencies[]
): IntlayerDependencyRemoval[] =>
  packageJsonDependencies.flatMap(({ packageJsonPath, dependencies }) =>
    dependencies
      .filter(({ packageName }) => isDeprecatedIntlayerPackage(packageName))
      .map((dependency) => ({ ...dependency, packageJsonPath }))
  );

/**
 * Writes the upgraded ranges back to their `package.json` and drops the removed
 * dependencies, keeping the file's indentation and trailing newline.
 */
export const writeIntlayerDependencyUpgrades = async (
  rootDir: string,
  upgrades: IntlayerDependencyUpgrade[],
  removals: IntlayerDependencyRemoval[] = []
): Promise<void> => {
  const packageJsonPaths = [
    ...new Set(
      [...upgrades, ...removals].map(({ packageJsonPath }) => packageJsonPath)
    ),
  ];

  for (const packageJsonPath of packageJsonPaths) {
    const absolutePath = join(rootDir, packageJsonPath);
    const content = await readFile(absolutePath, 'utf8');
    const packageJson = JSON.parse(content);

    for (const upgrade of upgrades) {
      if (upgrade.packageJsonPath !== packageJsonPath) continue;
      packageJson[upgrade.dependencyField][upgrade.packageName] =
        upgrade.nextRange;
    }

    for (const removal of removals) {
      if (removal.packageJsonPath !== packageJsonPath) continue;
      Reflect.deleteProperty(
        packageJson[removal.dependencyField],
        removal.packageName
      );
    }

    const indentation = content.match(/^[ \t]+(?=")/m)?.[0] ?? 2;
    const trailingNewline = content.endsWith('\n') ? '\n' : '';

    await writeFile(
      absolutePath,
      `${JSON.stringify(packageJson, null, indentation)}${trailingNewline}`,
      'utf8'
    );
  }
};
