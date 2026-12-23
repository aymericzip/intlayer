import { getIntlayer } from 'intlayer';
import {
  BASE_LIBRARY_ID,
  type BenchmarkComparison,
  type ComparisonRow,
  type FrameworkComparison,
} from '~/components/I18nBenchmark/benchmarkComparison';
import { getBenchmarkReportUrl } from '~/components/I18nBenchmark/benchmarkData';
import {
  BENCHMARK_METRICS,
  type MetricId,
} from '~/components/I18nBenchmark/benchmarkMetrics';
import {
  buildLibraries,
  getMetricValue,
} from '~/components/I18nBenchmark/benchmarkUtils';
import type {
  BenchmarkCategory,
  BenchmarkSummary,
  FrameworkKey,
} from '~/components/I18nBenchmark/constants';
import { createKeyedRevalidatedMemo } from '~/utils/createRevalidatedMemo';

/** Loading strategy of the comparison: the one the benchmark opens with. */
const COMPARISON_CATEGORY: BenchmarkCategory = 'static';

const SORTING_METRIC_ID: MetricId = 'page-size';

/** Rows of a report, lightest page first, followed by the baseline app. */
export const buildComparisonRows = (
  summary: BenchmarkSummary,
  baseAppLabel: string
): ComparisonRow[] => {
  const sortingIndex = BENCHMARK_METRICS.findIndex(
    ({ id }) => id === SORTING_METRIC_ID
  );
  const getValues = (libId: string): (number | null)[] =>
    BENCHMARK_METRICS.map((metric) =>
      getMetricValue(metric, summary, libId, COMPARISON_CATEGORY)
    );
  const getSortingValue = ({ values }: ComparisonRow): number =>
    values[sortingIndex] ?? Number.MAX_VALUE;

  const libraryRows = buildLibraries(summary)
    .map((library) => ({ ...library, values: getValues(library.id) }))
    .sort((rowA, rowB) => getSortingValue(rowA) - getSortingValue(rowB));

  if (!summary.libs[BASE_LIBRARY_ID]) return libraryRows;

  return [
    ...libraryRows,
    {
      id: BASE_LIBRARY_ID,
      name: baseAppLabel,
      version: null,
      values: getValues(BASE_LIBRARY_ID),
    },
  ];
};

const REPORT_REVALIDATION_INTERVAL_MS = 24 * 60 * 60 * 1000;
const REPORT_TIMEOUT_MS = 10_000;

/** Every framework of the benchmark. */
export const BENCHMARK_FRAMEWORKS: readonly FrameworkKey[] = [
  'nextjs',
  'tanstack',
  'vite-vue',
  'vite-solid',
  'vite-svelte',
];

/** Reads a published report once for every page and locale of a build. */
const fetchReport = createKeyedRevalidatedMemo<BenchmarkSummary>(
  async (reportUrl) => {
    try {
      const response = await fetch(reportUrl, {
        signal: AbortSignal.timeout(REPORT_TIMEOUT_MS),
      });

      return response.ok ? await response.json() : null;
    } catch (error) {
      console.error('Error fetching the i18n benchmark:', error);
      return null;
    }
  },
  { revalidationIntervalMs: REPORT_REVALIDATION_INTERVAL_MS }
);

/**
 * Compares the libraries of the given frameworks. Unreachable reports are left
 * out; `null` when none is available, so the page renders without the tables.
 */
export const getBenchmarkComparison = async (
  locale: string,
  frameworks: readonly FrameworkKey[]
): Promise<BenchmarkComparison | null> => {
  if (frameworks.length === 0) return null;

  const { title, library, metrics, baseApp, ...content } = getIntlayer(
    'i18n-benchmark',
    locale
  );
  const frameworkLabels = {
    nextjs: content.nextjs,
    tanstack: content.tanstack,
    'vite-vue': content.vite_vue,
    'vite-solid': content.vite_solid,
    'vite-svelte': content.vite_svelte,
  } satisfies Record<FrameworkKey, string>;

  const comparisons = await Promise.all(
    frameworks.map(async (framework): Promise<FrameworkComparison[]> => {
      const summary = await fetchReport(
        getBenchmarkReportUrl(framework, COMPARISON_CATEGORY)
      );

      if (!summary) return [];

      return [
        {
          framework,
          caption: `${title} – ${frameworkLabels[framework]}`,
          measuredAt: summary.meta?.generatedAt ?? null,
          rows: buildComparisonRows(summary, baseApp),
        },
      ];
    })
  );
  const availableComparisons = comparisons.flat();

  if (availableComparisons.length === 0) return null;

  return {
    libraryLabel: library,
    metricLabels: BENCHMARK_METRICS.map(
      ({ id, unit }) => `${metrics[id].label} (${unit})`
    ),
    frameworks: availableComparisons,
  };
};

const BENCHMARK_TAG_PATTERN = /<I18nBenchmark\b[^>]*>/g;
const FRAMEWORK_ATTRIBUTE_PATTERN = /\bframework="([^"]+)"/;

/**
 * Frameworks compared by the `<I18nBenchmark>` tags of a Markdown document.
 * A tag without `framework` lets the reader pick any of them.
 */
export const getBenchmarkedFrameworks = (
  markdown: string,
  allFrameworks: readonly FrameworkKey[]
): FrameworkKey[] => {
  const tagFrameworks = (markdown.match(BENCHMARK_TAG_PATTERN) ?? []).map(
    (tag) => tag.match(FRAMEWORK_ATTRIBUTE_PATTERN)?.[1]
  );

  return allFrameworks.filter((framework) =>
    tagFrameworks.some(
      (tagFramework) => !tagFramework || tagFramework === framework
    )
  );
};

/** Comparison behind the `<I18nBenchmark>` tags of an article, if any. */
export const getArticleBenchmarkComparison = (
  markdown: string,
  locale: string
): Promise<BenchmarkComparison | null> =>
  getBenchmarkComparison(
    locale,
    getBenchmarkedFrameworks(markdown, BENCHMARK_FRAMEWORKS)
  );
