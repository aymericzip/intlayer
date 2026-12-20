import type {
  BenchmarkCategory,
  BenchmarkHistoryIndex,
  BenchmarkSummary,
  FrameworkKey,
  LibraryTimeline,
} from './constants';

const GITHUB_RAW_REPORT_URL =
  'https://raw.githubusercontent.com/intlayer-org/benchmark-i18n/main/report';
const GITHUB_RAW_BASE_URL = `${GITHUB_RAW_REPORT_URL}/scripts`;
/** One JSON per measured library release, plus `index.json` listing them. */
const GITHUB_RAW_HISTORY_URL = `${GITHUB_RAW_REPORT_URL}/history`;

/** Framework segment used in the report file names. */
const REPORT_FRAMEWORK_NAMES: Record<FrameworkKey, string> = {
  nextjs: 'nextjs',
  tanstack: 'tanstack',
  'vite-vue': 'vite_vue',
  'vite-solid': 'vite_solid',
  'vite-svelte': 'vite_svelte',
};

/** Every loading strategy a summary is published for. */
export const BENCHMARK_CATEGORIES: readonly BenchmarkCategory[] = [
  'static',
  'dynamic',
  'scoped-static',
  'scoped-dynamic',
];

/** URL of the published JSON summary of one framework and category. */
export const getBenchmarkReportUrl = (
  framework: FrameworkKey,
  category: BenchmarkCategory
): string =>
  `${GITHUB_RAW_BASE_URL}/summarize-${REPORT_FRAMEWORK_NAMES[framework]}-${category}.json`;

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch benchmark data: ${response.statusText}`);
  }

  return response.json();
};

/** Fetches the published benchmark summary of one framework and category. */
export const fetchBenchmarkData = (
  framework: FrameworkKey,
  category: BenchmarkCategory
): Promise<BenchmarkSummary> =>
  fetchJson(getBenchmarkReportUrl(framework, category));

/** URL of a file of the version history (`index.json` by default). */
export const getBenchmarkHistoryUrl = (path = 'index.json'): string =>
  `${GITHUB_RAW_HISTORY_URL}/${path}`;

/** Fetches the list of measured releases of every library. */
export const fetchBenchmarkHistoryIndex = (): Promise<BenchmarkHistoryIndex> =>
  fetchJson(getBenchmarkHistoryUrl());

/**
 * Fetches the releases of one library on one framework in a single file
 * (`path` from the history index: its `latest` or `all` timeline).
 */
export const fetchLibraryTimeline = (path: string): Promise<LibraryTimeline> =>
  fetchJson(getBenchmarkHistoryUrl(path));
