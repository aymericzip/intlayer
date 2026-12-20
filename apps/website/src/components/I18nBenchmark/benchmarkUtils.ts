import type { MetricDefinition } from './benchmarkMetrics';
import {
  type BenchmarkCategory,
  type BenchmarkHistoryIndex,
  type BenchmarkSummary,
  type CategoryBenchmark,
  type ChartItem,
  type FrameworkKey,
  getLibColor,
  isIntlayerLib,
  type LibInfo,
  type LibraryBenchmark,
  type LibraryTimeline,
} from './constants';

/** Library id of the baseline app, kept whatever the package filter. */
const BASE_LIBRARY_ID = 'base';

const APP_SUFFIX_PATTERN =
  /-app-(nextjs|tanstack|vite-vue|vite-solid|vite-svelte)$/;

/** Human readable name of a library id from the benchmark report. */
export const getDisplayName = (libId: string, baseAppLabel: string): string => {
  if (libId === BASE_LIBRARY_ID) return baseAppLabel;

  const cleanedId = libId.replace(APP_SUFFIX_PATTERN, '');

  if (cleanedId === 'intlayer') return 'Intlayer';
  if (cleanedId.startsWith('intlayer-compat-')) {
    return cleanedId.replace(/^intlayer-compat-/, '@intlayer/');
  }

  return cleanedId;
};

/** Higher scores are listed first: baseline, Intlayer, then by adoption. */
const POPULARITY_SCORES: Record<string, number> = {
  base: 1000,
  intlayer: 900,
  'next-intlayer': 900,
  'react-i18next': 140,
  'react-intl': 130,
  'next-i18next': 120,
  'next-intl': 110,
  lingui: 100,
  'next-translate': 90,
  'use-intl': 80,
  'next-international': 70,
  tolgee: 60,
  paraglide: 50,
  'paraglide-next': 50,
  'lingo.dev': 30,
  'gt-next': 20,
  'gt-react': 20,
  wuchale: 10,
};

const INTLAYER_COMPAT_SCORE = 890;
const DEFAULT_POPULARITY_SCORE = 50;

export const getPopularityScore = (libId: string): number =>
  POPULARITY_SCORES[libId] ??
  (isIntlayerLib(libId) ? INTLAYER_COMPAT_SCORE : DEFAULT_POPULARITY_SCORE);

/** Categories to read instead when a library has no result for the requested one. */
const CATEGORY_FALLBACKS: Record<BenchmarkCategory, BenchmarkCategory[]> = {
  'scoped-dynamic': ['dynamic', 'scoped-static', 'static'],
  dynamic: ['static'],
  'scoped-static': ['static'],
  static: [],
};

export const resolveCategoryData = (
  libraryData: LibraryBenchmark | undefined,
  category: BenchmarkCategory
): CategoryBenchmark | null => {
  for (const candidate of [category, ...CATEGORY_FALLBACKS[category]]) {
    const categoryData = libraryData?.[candidate];
    if (categoryData) return categoryData;
  }

  return null;
};

/**
 * Libraries of a report, sorted by popularity.
 * When `packages` is given, only those library ids (plus the baseline) are kept.
 */
export const buildLibraries = (
  summary: BenchmarkSummary | undefined,
  baseAppLabel: string,
  packages?: readonly string[]
): LibInfo[] =>
  Object.entries(summary?.libs ?? {})
    .filter(
      ([libId]) =>
        !packages?.length ||
        libId === BASE_LIBRARY_ID ||
        packages.includes(libId)
    )
    .map(([libId, libraryData]) => ({
      id: libId,
      name: getDisplayName(libId, baseAppLabel),
      version: libraryData.global?.version ?? null,
    }))
    .sort(
      (libraryA, libraryB) =>
        getPopularityScore(libraryB.id) - getPopularityScore(libraryA.id)
    );

/** Chart rows of the active libraries for a metric, sorted ascending. */
export const buildChartData = ({
  metric,
  summary,
  libraries,
  activeLibs,
  category,
  isDarkMode,
}: {
  metric: MetricDefinition;
  summary: BenchmarkSummary | undefined;
  libraries: LibInfo[];
  activeLibs: Record<string, boolean>;
  category: BenchmarkCategory;
  isDarkMode: boolean;
}): ChartItem[] => {
  if (!summary?.libs) return [];

  return libraries
    .filter((library) => activeLibs[library.id] ?? true)
    .flatMap((library): ChartItem[] => {
      const libraryData = summary.libs[library.id];
      const categoryData = resolveCategoryData(libraryData, category);
      if (!libraryData || !categoryData) return [];

      const metricData = metric.extract(categoryData, libraryData);
      if (!metricData) return [];

      return [
        {
          label: library.name,
          libId: library.id,
          value: metric.transform(metricData.avg),
          min: metric.transform(metricData.min),
          max: metric.transform(metricData.max),
          color: getLibColor(library.id, isDarkMode),
          version: library.version,
        },
      ];
    })
    .sort((itemA, itemB) => itemA.value - itemB.value);
};

// ─── Version history ─────────────────────────────────────────────────────────

const parseVersion = (version: string) => {
  const [release, prerelease] = version.split(/-(.*)/s);

  return {
    numbers: release.split('.').map((part) => Number.parseInt(part, 10) || 0),
    prerelease: prerelease ?? null,
  };
};

/** Semver order: `9.9.2` < `9.9.10`, and `9.9.7-canary.1` < `9.9.7`. */
export const compareVersions = (versionA: string, versionB: string): number => {
  const parsedA = parseVersion(versionA);
  const parsedB = parseVersion(versionB);
  const length = Math.max(parsedA.numbers.length, parsedB.numbers.length);

  for (let index = 0; index < length; index++) {
    const difference =
      (parsedA.numbers[index] ?? 0) - (parsedB.numbers[index] ?? 0);
    if (difference !== 0) return difference;
  }

  if (parsedA.prerelease === parsedB.prerelease) return 0;
  if (parsedA.prerelease === null) return 1;
  if (parsedB.prerelease === null) return -1;

  return parsedA.prerelease.localeCompare(parsedB.prerelease, undefined, {
    numeric: true,
  });
};

/**
 * Libraries with a release timeline on a framework, sorted by popularity.
 * `version` is the newest measured release.
 */
export const buildVersionedLibraries = (
  index: BenchmarkHistoryIndex | undefined,
  framework: FrameworkKey,
  baseAppLabel: string,
  packages?: readonly string[]
): LibInfo[] =>
  Object.entries(index?.libs ?? {})
    .filter(([libId]) => !packages?.length || packages.includes(libId))
    .flatMap(([libId, entry]): LibInfo[] => {
      if (!entry.timelines?.[framework]) return [];

      const [latest] = entry.versions
        .filter((versionEntry) => versionEntry.frameworks[framework]?.length)
        .sort((entryA, entryB) =>
          compareVersions(entryB.version, entryA.version)
        );

      return [
        {
          id: libId,
          name: getDisplayName(libId, baseAppLabel),
          version: latest?.version ?? null,
        },
      ];
    })
    .sort(
      (libraryA, libraryB) =>
        getPopularityScore(libraryB.id) - getPopularityScore(libraryA.id)
    );

/** Chart rows of a timeline, one per active release, oldest first. */
export const buildVersionChartData = ({
  metric,
  timeline,
  activeVersions,
  category,
  isDarkMode,
}: {
  metric: MetricDefinition;
  timeline: LibraryTimeline | undefined;
  activeVersions: Record<string, boolean>;
  category: BenchmarkCategory;
  isDarkMode: boolean;
}): ChartItem[] => {
  if (!timeline) return [];

  const color = getLibColor(timeline.library, isDarkMode);

  return timeline.versions
    .filter((release) => activeVersions[release.version] ?? true)
    .sort((releaseA, releaseB) =>
      compareVersions(releaseA.version, releaseB.version)
    )
    .flatMap((release): ChartItem[] => {
      const categoryData = resolveCategoryData(release, category);
      if (!categoryData) return [];

      const metricData = metric.extract(categoryData, release);
      if (!metricData) return [];

      return [
        {
          label: `v${release.version}`,
          libId: timeline.library,
          value: metric.transform(metricData.avg),
          min: metric.transform(metricData.min),
          max: metric.transform(metricData.max),
          color,
          version: release.version,
        },
      ];
    });
};
