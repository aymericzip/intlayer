import { compareVersions } from '@intlayer/config/utils';
import {
  fetchLatestPackageVersion,
  getIntlayerDependencies,
  type IntlayerDependency,
  isDeprecatedIntlayerPackage,
  toRange,
} from '@intlayer/engine/cli';

/** How long a fetched `latest` version is reused before asking npm again. */
const LATEST_VERSION_TTL = 60 * 60 * 1000;

/** An Intlayer dependency located in the text of its `package.json`. */
type LocatedIntlayerDependency = IntlayerDependency & {
  /** Offset of the opening quote of the package name. */
  entryStartOffset: number;
  /** Offset of the range text (without quotes) in the `package.json`. */
  rangeStartOffset: number;
  /** Offset right after the range text (without quotes). */
  rangeEndOffset: number;
};

/** An Intlayer dependency range of a `package.json` older than `latest`. */
export type OutdatedIntlayerDependency = LocatedIntlayerDependency & {
  /** Range the dependency is upgraded to, e.g. `^9.8.3`. */
  nextRange: string;
};

/** A dependency on a package removed from Intlayer, to uninstall. */
export type DeprecatedIntlayerDependency = LocatedIntlayerDependency;

/** Reduces a range or version to its `major.minor.patch` core. */
const getVersionCore = (version: string): string | undefined =>
  version.match(/\d+\.\d+\.\d+/)?.[0];

/** Intlayer dependencies of a `package.json` text, none while it is unparsable. */
const parseIntlayerDependencies = (
  packageJsonText: string
): IntlayerDependency[] => {
  try {
    return getIntlayerDependencies(JSON.parse(packageJsonText));
  } catch {
    // Being edited
    return [];
  }
};

const escapeRegExp = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Text span of the object value of a top-level dependency field, e.g. the
 * `{ … }` of `"dependencies": { … }`. Dependency maps are flat, so the first
 * closing brace ends it.
 */
const findDependencyFieldSpan = (
  packageJsonText: string,
  dependencyField: IntlayerDependency['dependencyField']
): { start: number; end: number } | undefined => {
  const fieldMatch = new RegExp(`"${dependencyField}"\\s*:\\s*\\{`).exec(
    packageJsonText
  );

  if (!fieldMatch) return undefined;

  const start = fieldMatch.index + fieldMatch[0].length;
  const end = packageJsonText.indexOf('}', start);

  return end === -1 ? undefined : { start, end };
};

/** Finds the entry of a dependency in the text of its `package.json`. */
const locateDependency = (
  packageJsonText: string,
  dependency: IntlayerDependency
): LocatedIntlayerDependency | undefined => {
  const fieldSpan = findDependencyFieldSpan(
    packageJsonText,
    dependency.dependencyField
  );

  if (!fieldSpan) return undefined;

  const entryMatch = new RegExp(
    `"${escapeRegExp(dependency.packageName)}"\\s*:\\s*"(${escapeRegExp(dependency.currentRange)})"`
  ).exec(packageJsonText.slice(fieldSpan.start, fieldSpan.end));

  if (!entryMatch) return undefined;

  const entryStartOffset = fieldSpan.start + entryMatch.index;
  // The range is the last thing before the closing quote of the entry
  const rangeEndOffset = entryStartOffset + entryMatch[0].length - 1;

  return {
    ...dependency,
    entryStartOffset,
    rangeStartOffset: rangeEndOffset - dependency.currentRange.length,
    rangeEndOffset,
  };
};

/**
 * Lists the Intlayer dependencies of a `package.json` whose range is older
 * than the `latest` version, with the offsets of their range text. Deprecated
 * packages and packages missing from `latestVersions` (unknown or not fetched)
 * are left out.
 */
export const findOutdatedIntlayerDependencies = (
  packageJsonText: string,
  latestVersions: ReadonlyMap<string, string | null>
): OutdatedIntlayerDependency[] =>
  parseIntlayerDependencies(packageJsonText).flatMap((dependency) => {
    const latestVersion = latestVersions.get(dependency.packageName);
    const currentVersionCore = getVersionCore(dependency.currentRange);
    const latestVersionCore = latestVersion && getVersionCore(latestVersion);

    if (
      isDeprecatedIntlayerPackage(dependency.packageName) ||
      !latestVersion ||
      !currentVersionCore ||
      !latestVersionCore ||
      !compareVersions(currentVersionCore, '<', latestVersionCore)
    ) {
      return [];
    }

    const locatedDependency = locateDependency(packageJsonText, dependency);

    return locatedDependency
      ? [
          {
            ...locatedDependency,
            nextRange: toRange(dependency.currentRange, latestVersion),
          },
        ]
      : [];
  });

/** Lists the dependencies of a `package.json` on packages Intlayer removed. */
export const findDeprecatedIntlayerDependencies = (
  packageJsonText: string
): DeprecatedIntlayerDependency[] =>
  parseIntlayerDependencies(packageJsonText).flatMap((dependency) =>
    isDeprecatedIntlayerPackage(dependency.packageName)
      ? (locateDependency(packageJsonText, dependency) ?? [])
      : []
  );

/** Drops a dependency entry and the comma separating it from the others. */
const removeDependencyEntry = (
  packageJsonText: string,
  { entryStartOffset, rangeEndOffset }: LocatedIntlayerDependency
): string => {
  const textBefore = packageJsonText.slice(0, entryStartOffset).trimEnd();
  const textAfter = packageJsonText.slice(rangeEndOffset + 1);
  const followingComma = /^\s*,/.exec(textAfter);

  return followingComma
    ? textBefore + textAfter.slice(followingComma[0].length)
    : textBefore.replace(/,$/, '') + textAfter;
};

/**
 * Upgrades every outdated Intlayer dependency of a `package.json` text to its
 * `latest` version and removes the deprecated ones, keeping the formatting.
 */
export const upgradeIntlayerDependenciesText = (
  packageJsonText: string,
  latestVersions: ReadonlyMap<string, string | null>
): string => {
  // From the end, so that the offsets of the remaining edits stay valid
  const upgradedText = findOutdatedIntlayerDependencies(
    packageJsonText,
    latestVersions
  )
    .sort((first, second) => second.rangeStartOffset - first.rangeStartOffset)
    .reduce(
      (text, { rangeStartOffset, rangeEndOffset, nextRange }) =>
        text.slice(0, rangeStartOffset) +
        nextRange +
        text.slice(rangeEndOffset),
      packageJsonText
    );

  return findDeprecatedIntlayerDependencies(upgradedText)
    .sort((first, second) => second.entryStartOffset - first.entryStartOffset)
    .reduce(removeDependencyEntry, upgradedText);
};

/** Cached `latest` version lookups, shared by every open `package.json`. */
const latestVersionCache = new Map<
  string,
  { fetchedAt: number; version: Promise<string | null> }
>();

/**
 * `latest` version of a package on npm, cached for {@link LATEST_VERSION_TTL}.
 * Failed lookups resolve to `null` and are retried on the next call.
 */
export const getCachedLatestPackageVersion = (
  packageName: string
): Promise<string | null> => {
  const cachedEntry = latestVersionCache.get(packageName);

  if (cachedEntry && Date.now() - cachedEntry.fetchedAt < LATEST_VERSION_TTL) {
    return cachedEntry.version;
  }

  const version = fetchLatestPackageVersion(packageName).then(
    (latestVersion) => {
      if (latestVersion === null) latestVersionCache.delete(packageName);
      return latestVersion;
    }
  );

  latestVersionCache.set(packageName, { fetchedAt: Date.now(), version });

  return version;
};

/**
 * `latest` versions of the Intlayer packages declared in a `package.json`,
 * deprecated ones excluded.
 */
export const getLatestIntlayerVersions = async (
  packageJsonText: string
): Promise<Map<string, string | null>> => {
  const packageNames = [
    ...new Set(
      parseIntlayerDependencies(packageJsonText).map(
        ({ packageName }) => packageName
      )
    ),
  ].filter((packageName) => !isDeprecatedIntlayerPackage(packageName));

  return new Map(
    await Promise.all(
      packageNames.map(
        async (packageName) =>
          [
            packageName,
            await getCachedLatestPackageVersion(packageName),
          ] as const
      )
    )
  );
};
