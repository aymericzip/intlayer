import { describe, expect, it } from 'bun:test';
import { BENCHMARK_METRICS, type MetricId } from './benchmarkMetrics';
import {
  buildChartData,
  buildLibraries,
  buildLibraryRows,
  buildVersionChartData,
  compareVersions,
  getDisplayName,
  getMetricValue,
  getRowsMaximum,
  resolveCategoryData,
} from './benchmarkUtils';
import type {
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
  libraries: buildLibraries(summary),
  category: 'static' as const,
  isDarkMode: false,
};

describe('getDisplayName', () => {
  it('maps ids to readable names', () => {
    expect(getDisplayName('intlayer-app-tanstack')).toBe('Intlayer');
    expect(getDisplayName('intlayer-compat-next-intl')).toBe(
      '@intlayer/next-intl'
    );
    expect(getDisplayName('next-intl')).toBe('next-intl');
  });
});

describe('buildLibraries', () => {
  it('leaves out the baseline, sorts by popularity and reads versions', () => {
    expect(buildLibraries(summary)).toEqual([
      { id: 'intlayer', name: 'Intlayer', version: '9.0.0' },
      { id: 'react-i18next', name: 'react-i18next', version: '15.0.0' },
    ]);
  });
  it('keeps only the listed packages', () => {
    expect(
      buildLibraries(summary, ['react-i18next']).map(({ id }) => id)
    ).toEqual(['react-i18next']);
  });

  it('keeps every library when the package list is empty', () => {
    expect(buildLibraries(summary, [])).toHaveLength(2);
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
    ).toEqual([{ libId: 'intlayer', value: 3.3, min: 3.3, max: 3.3 }]);
  });

  it('reports hydration time', () => {
    const chartData = buildChartData({
      ...baseOptions,
      metric: getMetric('hydration'),
    });

    expect(chartData.map(({ libId, min, max }) => [libId, min, max])).toEqual([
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
  it('charts one item per release, oldest first', () => {
    const items = buildVersionChartData({
      metric: getMetric('lib-size'),
      timeline: timelineOf(release('16.3.0', 4096), release('15.0.0', 2048)),
      category: 'static',
      isDarkMode: false,
    });

    expect(items.map(({ label, value }) => [label, value])).toEqual([
      ['v15.0.0', 2],
      ['v16.3.0', 4],
    ]);
  });

  it('skips releases without the metric', () => {
    const items = buildVersionChartData({
      metric: getMetric('reactivity'),
      timeline: timelineOf(
        release('16.3.0', 4096, 12),
        release('15.0.0', 2048),
        release('14.0.0', 1024, 20)
      ),
      category: 'dynamic',
      isDarkMode: false,
    });

    expect(items.map(({ version }) => version)).toEqual(['14.0.0', '16.3.0']);
  });

  it('charts nothing before the timeline loads', () => {
    expect(
      buildVersionChartData({
        metric: getMetric('lib-size'),
        timeline: undefined,
        category: 'static',
        isDarkMode: false,
      })
    ).toEqual([]);
  });
});

describe('getMetricValue', () => {
  it('reads one library, baseline included', () => {
    expect(
      getMetricValue(getMetric('hydration'), summary, 'base', 'static')
    ).toBe(4);
    expect(
      getMetricValue(getMetric('lib-size'), summary, 'react-i18next', 'static')
    ).toBeNull();
    expect(
      getMetricValue(getMetric('lib-size'), undefined, 'intlayer', 'static')
    ).toBeNull();
  });
});

describe('buildLibraryRows', () => {
  const rowSummary: BenchmarkSummary = {
    libs: {
      'next-intlayer': release('9.0.0', 4096),
      'next-i18next': release('16.3.0', 8192),
      'next-intl': release('4.0.0', 2048),
      wuchale: { global: { version: '1.0.0' }, static: {} },
    },
  };
  const rowOptions = {
    metric: getMetric('lib-size'),
    summary: rowSummary,
    libraries: buildLibraries(rowSummary),
    hiddenLibraryIds: new Set<string>(),
    category: 'static' as const,
    isDarkMode: false,
  };

  it('orders by value, then unmeasured, then unchecked libraries', () => {
    const rows = buildLibraryRows({
      ...rowOptions,
      hiddenLibraryIds: new Set(['next-intl']),
    });

    expect(rows.map(({ library }) => library.id)).toEqual([
      'next-intlayer',
      'next-i18next',
      'wuchale',
      'next-intl',
    ]);
    expect(rows.at(-1)?.isVisible).toBe(false);
  });

  it('scales on the visible libraries only', () => {
    expect(getRowsMaximum(buildLibraryRows(rowOptions))).toBe(8);
    expect(
      getRowsMaximum(
        buildLibraryRows({
          ...rowOptions,
          hiddenLibraryIds: new Set(['next-i18next']),
        })
      )
    ).toBe(4);
    expect(getRowsMaximum([])).toBe(0);
  });

  it('lists the older releases, without the current one', () => {
    const rows = buildLibraryRows({
      ...rowOptions,
      timelines: {
        'next-i18next': timelineOf(
          release('16.3.0', 8192),
          release('15.0.0', 10240)
        ),
      },
    });
    const row = rows.find(({ library }) => library.id === 'next-i18next');

    expect(row?.previous.map(({ version }) => version)).toEqual(['15.0.0']);
    expect(getRowsMaximum(rows)).toBe(10);
  });
});
