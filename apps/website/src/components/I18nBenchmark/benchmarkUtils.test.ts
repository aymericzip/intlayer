import { describe, expect, it } from 'bun:test';
import { BENCHMARK_METRICS, type MetricId } from './benchmarkMetrics';
import {
  buildChartData,
  buildLibraries,
  buildVersionChartData,
  buildVersionedLibraries,
  compareVersions,
  getDisplayName,
  resolveCategoryData,
} from './benchmarkUtils';
import type {
  BenchmarkHistoryIndex,
  BenchmarkSummary,
  LibraryRelease,
  LibraryTimeline,
} from './constants';

const getMetric = (metricId: MetricId) => {
  const metric = BENCHMARK_METRICS.find(({ id }) => id === metricId);
  if (!metric) throw new Error(`Unknown metric ${metricId}`);
  return metric;
};

const summary: BenchmarkSummary = {
  libs: {
    base: {
      global: { version: null },
      static: {
        reactivity: {
          status: 'ok',
          e2eAvgMs: 8,
          byLocale: {
            en: { e2e: { avg: 8, min: 7, max: 9 } },
            fr: { e2e: { avg: 8, min: 6.5, max: 12 } },
          },
        },
        rendering: { hydrationAvgMs: 4 },
      },
    },
    intlayer: {
      global: { version: '9.0.0', libSize: { status: 'ok', gzip: 2048 } },
      static: {
        reactivity: { status: 'ok', e2eAvgMs: 3.25 },
        rendering: {
          hydrationAvgMs: 5,
          byLocale: {
            en: {
              hydration: { avg: 5, min: 2, max: 9 },
              hydrationInstrumented: true,
            },
          },
        },
      },
    },
    'react-i18next': {
      global: { version: '15.0.0' },
      static: { reactivity: { status: 'missing' } },
    },
  },
};

const baseOptions = {
  summary,
  libraries: buildLibraries(summary, 'Base App'),
  activeLibs: {},
  category: 'static' as const,
  isDarkMode: false,
};

describe('getDisplayName', () => {
  it('maps ids to readable names', () => {
    expect(getDisplayName('base', 'Base App')).toBe('Base App');
    expect(getDisplayName('intlayer-app-tanstack', 'Base App')).toBe(
      'Intlayer'
    );
    expect(getDisplayName('intlayer-compat-next-intl', 'Base App')).toBe(
      '@intlayer/next-intl'
    );
    expect(getDisplayName('next-intl', 'Base App')).toBe('next-intl');
  });
});

describe('buildLibraries', () => {
  it('sorts libraries by popularity and reads versions', () => {
    expect(buildLibraries(summary, 'Base App')).toEqual([
      { id: 'base', name: 'Base App', version: null },
      { id: 'intlayer', name: 'Intlayer', version: '9.0.0' },
      { id: 'react-i18next', name: 'react-i18next', version: '15.0.0' },
    ]);
  });
  it('keeps only the listed packages and the baseline', () => {
    expect(
      buildLibraries(summary, 'Base App', ['react-i18next']).map(({ id }) => id)
    ).toEqual(['base', 'react-i18next']);
  });

  it('keeps every library when the package list is empty', () => {
    expect(buildLibraries(summary, 'Base App', [])).toHaveLength(3);
  });
});

describe('resolveCategoryData', () => {
  it('falls back to a less specific category', () => {
    expect(resolveCategoryData(summary.libs.intlayer, 'scoped-dynamic')).toBe(
      summary.libs.intlayer.static ?? null
    );
    expect(resolveCategoryData(undefined, 'static')).toBeNull();
  });
});

describe('buildChartData', () => {
  it('reports locale switch reactivity with the per-locale range', () => {
    const chartData = buildChartData({
      ...baseOptions,
      metric: getMetric('reactivity'),
    });

    expect(
      chartData.map(({ libId, value, min, max }) => ({
        libId,
        value,
        min,
        max,
      }))
    ).toEqual([
      { libId: 'intlayer', value: 3.3, min: 3.3, max: 3.3 },
      { libId: 'base', value: 8, min: 6.5, max: 12 },
    ]);
  });

  it('reports hydration time', () => {
    const chartData = buildChartData({
      ...baseOptions,
      metric: getMetric('hydration'),
    });

    expect(chartData.map(({ libId, min, max }) => [libId, min, max])).toEqual([
      ['base', 4, 4],
      ['intlayer', 2, 9],
    ]);
  });

  it('converts library size to KB and skips unmeasured libraries', () => {
    const chartData = buildChartData({
      ...baseOptions,
      metric: getMetric('lib-size'),
    });

    expect(chartData).toHaveLength(1);
    expect(chartData[0]).toMatchObject({ libId: 'intlayer', value: 2 });
  });

  it('hides libraries toggled off', () => {
    const chartData = buildChartData({
      ...baseOptions,
      activeLibs: { base: false },
      metric: getMetric('reactivity'),
    });

    expect(chartData.map(({ libId }) => libId)).toEqual(['intlayer']);
  });
});

describe('compareVersions', () => {
  it('orders numerically, not lexically', () => {
    expect(compareVersions('9.9.10', '9.9.7')).toBeGreaterThan(0);
    expect(compareVersions('9.9.2', '9.9.7')).toBeLessThan(0);
    expect(compareVersions('10.0.0', '9.99.99')).toBeGreaterThan(0);
  });

  it('places a prerelease before its release', () => {
    expect(compareVersions('9.9.7-canary.2', '9.9.7')).toBeLessThan(0);
    expect(
      compareVersions('9.9.7-canary.10', '9.9.7-canary.2')
    ).toBeGreaterThan(0);
    expect(compareVersions('9.9.7', '9.9.7')).toBe(0);
  });
});

const historyIndex: BenchmarkHistoryIndex = {
  libs: {
    'next-i18next': {
      package: 'next-i18next',
      versions: [
        {
          version: '15.0.0',
          path: 'next-i18next/15.0.0.json',
          updatedAt: '2026-11-01T00:00:00.000Z',
          frameworks: { nextjs: ['static'] },
        },
        {
          version: '16.3.0',
          path: 'next-i18next/16.3.0.json',
          updatedAt: '2026-12-01T00:00:00.000Z',
          frameworks: { nextjs: ['static', 'dynamic'] },
        },
      ],
      timelines: {
        nextjs: {
          latest: 'next-i18next/timeline/nextjs.latest.json',
          all: 'next-i18next/timeline/nextjs.json',
          versions: 2,
        },
      },
    },
    'vue-i18n': {
      package: 'vue-i18n',
      versions: [
        {
          version: '11.0.0',
          path: 'vue-i18n/11.0.0.json',
          updatedAt: '2026-12-01T00:00:00.000Z',
          frameworks: { 'vite-vue': ['static'] },
        },
      ],
      timelines: {
        'vite-vue': {
          latest: 'vue-i18n/timeline/vite-vue.latest.json',
          all: 'vue-i18n/timeline/vite-vue.json',
          versions: 1,
        },
      },
    },
  },
};

const release = (
  version: string,
  gzip: number,
  e2eAvgMs?: number
): LibraryRelease => ({
  version,
  updatedAt: '2026-12-01T00:00:00.000Z',
  global: { version, libSize: { status: 'ok', gzip } },
  static: { reactivity: { status: 'ok', e2eAvgMs } },
});

const timelineOf = (...versions: LibraryRelease[]): LibraryTimeline => ({
  library: 'next-i18next',
  package: 'next-i18next',
  framework: 'nextjs',
  totalVersions: versions.length,
  versions,
});

describe('version history', () => {
  it('keeps only libraries with a timeline on the framework, with their newest release', () => {
    expect(buildVersionedLibraries(historyIndex, 'nextjs', 'Base')).toEqual([
      { id: 'next-i18next', name: 'next-i18next', version: '16.3.0' },
    ]);
    expect(
      buildVersionedLibraries(historyIndex, 'nextjs', 'Base', ['next-intl'])
    ).toEqual([]);
    expect(buildVersionedLibraries(undefined, 'nextjs', 'Base')).toEqual([]);
  });

  it('charts one row per active release, oldest first', () => {
    const items = buildVersionChartData({
      metric: getMetric('lib-size'),
      timeline: timelineOf(release('16.3.0', 4096), release('15.0.0', 2048)),
      activeVersions: {},
      category: 'static',
      isDarkMode: false,
    });

    expect(items.map(({ label, value }) => [label, value])).toEqual([
      ['v15.0.0', 2],
      ['v16.3.0', 4],
    ]);
  });

  it('skips toggled-off releases and releases without the metric', () => {
    const items = buildVersionChartData({
      metric: getMetric('reactivity'),
      timeline: timelineOf(
        release('16.3.0', 4096, 12),
        release('15.0.0', 2048),
        release('14.0.0', 1024, 20)
      ),
      activeVersions: { '14.0.0': false },
      category: 'dynamic',
      isDarkMode: false,
    });

    expect(items.map(({ version }) => version)).toEqual(['16.3.0']);
  });

  it('charts nothing before the timeline loads', () => {
    expect(
      buildVersionChartData({
        metric: getMetric('lib-size'),
        timeline: undefined,
        activeVersions: {},
        category: 'static',
        isDarkMode: false,
      })
    ).toEqual([]);
  });
});
