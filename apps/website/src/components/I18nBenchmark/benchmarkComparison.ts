import type { FrameworkKey } from './constants';

/** Library id of the baseline app: the same app without any i18n library. */
export const BASE_LIBRARY_ID = 'base';

export type ComparisonRow = {
  id: string;
  name: string;
  version: string | null;
  /** One value per metric of `BENCHMARK_METRICS`, `null` when unmeasured. */
  values: (number | null)[];
};

export type FrameworkComparison = {
  framework: FrameworkKey;
  caption: string;
  /** ISO date of the measurements. */
  measuredAt: string | null;
  rows: ComparisonRow[];
};

/**
 * Every metric of every library, small enough to be written in the page: the
 * published reports weigh hundreds of kilobytes each.
 */
export type BenchmarkComparison = {
  libraryLabel: string;
  /** Column headers, in the order of `ComparisonRow.values`. */
  metricLabels: string[];
  frameworks: FrameworkComparison[];
};

/**
 * Restricts a comparison to what one benchmark of an article shows. The
 * baseline app is always kept, as the reference of the other values.
 */
export const filterComparison = (
  comparison: BenchmarkComparison,
  framework?: FrameworkKey,
  packages?: readonly string[]
): BenchmarkComparison => ({
  ...comparison,
  frameworks: comparison.frameworks
    .filter((entry) => !framework || entry.framework === framework)
    .map((entry) => ({
      ...entry,
      rows: entry.rows.filter(
        ({ id }) =>
          !packages?.length || id === BASE_LIBRARY_ID || packages.includes(id)
      ),
    })),
});
