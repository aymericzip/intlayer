import type { MetricDefinition } from './benchmarkMetrics';
import {
  type BenchmarkCategory,
  type BenchmarkSummary,
  type CategoryBenchmark,
  type ChartItem,
  getLibColor,
  isIntlayerLib,
  isMainIntlayerLib,
  type LibInfo,
  type LibraryBenchmark,
  type LibraryTimeline,
} from './constants';

/** Library id of the baseline app: the same app without any i18n library. */
export const BASE_LIBRARY_ID = 'base';

const APP_SUFFIX_PATTERN =
  /-app-(nextjs|tanstack|vite-vue|vite-solid|vite-svelte)$/;

/** Human readable name of a library id from the benchmark report. */
export const getDisplayName = (libId: string): string => {
  const cleanedId = libId.replace(APP_SUFFIX_PATTERN, '');

  if (cleanedId === 'intlayer') return 'Intlayer';
  if (cleanedId.startsWith('intlayer-compat-')) {
    return cleanedId.replace(/^intlayer-compat-/, '@intlayer/');
  }

  return cleanedId;
};

/** Higher scores are listed first: Intlayer, then by adoption. */
const POPULARITY_SCORES: Record<string, number> = {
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
 * Libraries of a report without the baseline app, sorted by popularity.
 * When `packages` is given, only those library ids are kept.
 */
export const buildLibraries = (
  summary: BenchmarkSummary | undefined,
  packages?: readonly string[]
): LibInfo[] =>
  Object.entries(summary?.libs ?? {})
    .filter(
      ([libId]) =>
        libId !== BASE_LIBRARY_ID &&
        (!packages?.length || packages.includes(libId))
    )
    .map(([libId, libraryData]) => ({
      id: libId,
      name: getDisplayName(libId),
      version: libraryData.global?.version ?? null,
    }))
    .sort(
      (libraryA, libraryB) =>
        getPopularityScore(libraryB.id) - getPopularityScore(libraryA.id)
    );

/** Average of a metric for one library, `null` when it was not measured. */
export const getMetricValue = (
  metric: MetricDefinition,
  summary: BenchmarkSummary | undefined,
  libId: string,
  category: BenchmarkCategory
): number | null => {
  const libraryData = summary?.libs?.[libId];
  const categoryData = resolveCategoryData(libraryData, category);
  if (!libraryData || !categoryData) return null;

  const metricData = metric.extract(categoryData, libraryData);

  return metricData ? metric.transform(metricData.avg) : null;
};

/** Chart items of the libraries for a metric, sorted ascending. */
export const buildChartData = ({
  metric,
  summary,
  libraries,
  category,
  isDarkMode,
}: {
  metric: MetricDefinition;
  summary: BenchmarkSummary | undefined;
  libraries: LibInfo[];
  category: BenchmarkCategory;
  isDarkMode: boolean;
}): ChartItem[] => {
  if (!summary?.libs) return [];

  return libraries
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

/** Chart items of a timeline, one per release, oldest first. */
export const buildVersionChartData = ({
  metric,
  timeline,
  category,
  isDarkMode,
}: {
  metric: MetricDefinition;
  timeline: LibraryTimeline | undefined;
  category: BenchmarkCategory;
  isDarkMode: boolean;
}): ChartItem[] => {
  if (!timeline) return [];

  const color = getLibColor(timeline.library, isDarkMode);

  return [...timeline.versions]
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

// ─── Library rows ────────────────────────────────────────────────────────────

/** Older releases drawn next to the current one; more would be unreadable. */
const MAX_PREVIOUS_RELEASES = 5;

export type LibraryRow = {
  library: LibInfo;
  /** `false` when the reader unchecked the library. */
  isVisible: boolean;
  /** `null` when the metric was not measured for the library. */
  current: ChartItem | null;
  /** Older releases, oldest first. */
  previous: ChartItem[];
};

/** Measured rows first, then unmeasured ones, then the unchecked ones. */
const getRowGroup = ({ isVisible, current }: LibraryRow): number => {
  if (!isVisible) return 2;
  return current ? 0 : 1;
};

/** One row per library, best value first, unchecked libraries last. */
export const buildLibraryRows = ({
  metric,
  summary,
  libraries,
  hiddenLibraryIds,
  timelines = {},
  category,
  isDarkMode,
}: {
  metric: MetricDefinition;
  summary: BenchmarkSummary | undefined;
  libraries: LibInfo[];
  hiddenLibraryIds: ReadonlySet<string>;
  /** Release timelines by library id. */
  timelines?: Record<string, LibraryTimeline | undefined>;
  category: BenchmarkCategory;
  isDarkMode: boolean;
}): LibraryRow[] => {
  const chartItems = new Map(
    buildChartData({ metric, summary, libraries, category, isDarkMode }).map(
      (item) => [item.libId, item]
    )
  );

  return libraries
    .map((library): LibraryRow => ({
      library,
      isVisible: !hiddenLibraryIds.has(library.id),
      current: chartItems.get(library.id) ?? null,
      previous: buildVersionChartData({
        metric,
        timeline: timelines[library.id],
        category,
        isDarkMode,
      })
        .filter((item) => item.version !== library.version)
        .slice(-MAX_PREVIOUS_RELEASES),
    }))
    .sort(
      (rowA, rowB) =>
        getRowGroup(rowA) - getRowGroup(rowB) ||
        (rowA.current?.value ?? 0) - (rowB.current?.value ?? 0) ||
        Number(isMainIntlayerLib(rowB.library.id)) -
          Number(isMainIntlayerLib(rowA.library.id))
    );
};

/** Largest value drawn by the visible rows, used as the chart scale. */
export const getRowsMaximum = (rows: LibraryRow[]): number =>
  Math.max(
    0,
    ...rows
      .filter(({ isVisible }) => isVisible)
      .flatMap(({ current, previous }) =>
        current ? [...previous, current].map(({ value }) => value) : []
      )
  );
