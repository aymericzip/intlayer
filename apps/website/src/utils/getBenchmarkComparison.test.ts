import { describe, expect, it } from 'bun:test';
import {
  type BenchmarkComparison,
  filterComparison,
} from '~/components/I18nBenchmark/benchmarkComparison';
import type {
  BenchmarkSummary,
  FrameworkKey,
} from '~/components/I18nBenchmark/constants';
import {
  buildComparisonRows,
  getBenchmarkedFrameworks,
} from './getBenchmarkComparison';

const FRAMEWORKS: FrameworkKey[] = ['nextjs', 'tanstack', 'vite-vue'];

const library = (jsGzipAvg?: number) => ({
  global: { version: '1.0.0', libSize: { status: 'ok', gzip: 2048 } },
  static: { pageBundle: { status: 'ok', jsGzipAvg } },
});

const summary: BenchmarkSummary = {
  libs: {
    base: library(1024),
    'next-intl': library(4096),
    lingui: library(),
    'next-intlayer': library(3072),
  },
};

describe('buildComparisonRows', () => {
  it('lists every metric, lightest page first and the baseline last', () => {
    const rows = buildComparisonRows(summary, 'Base App');

    expect(rows.map(({ name }) => name)).toEqual([
      'next-intlayer',
      'next-intl',
      'lingui',
      'Base App',
    ]);
    expect(rows[0].values).toEqual([2, null, 3, null, null, null, null, null]);
  });
});

describe('filterComparison', () => {
  const comparison: BenchmarkComparison = {
    libraryLabel: 'Library',
    metricLabels: [],
    frameworks: FRAMEWORKS.map((framework) => ({
      framework,
      caption: framework,
      measuredAt: null,
      rows: buildComparisonRows(summary, 'Base App'),
    })),
  };

  it('keeps the framework, the listed packages and the baseline', () => {
    const { frameworks } = filterComparison(comparison, 'nextjs', [
      'next-intl',
    ]);

    expect(frameworks).toHaveLength(1);
    expect(frameworks[0].rows.map(({ id }) => id)).toEqual([
      'next-intl',
      'base',
    ]);
  });

  it('keeps everything without filter', () => {
    expect(filterComparison(comparison)).toEqual(comparison);
  });
});

describe('getBenchmarkedFrameworks', () => {
  it('reads the framework of each tag', () => {
    expect(
      getBenchmarkedFrameworks(
        '<I18nBenchmark framework="vite-vue" packages="vue-i18n" vertical/>\n<I18nBenchmark framework="nextjs"/>',
        FRAMEWORKS
      )
    ).toEqual(['nextjs', 'vite-vue']);
  });

  it('returns every framework for a tag without one, none without tag', () => {
    expect(
      getBenchmarkedFrameworks('<I18nBenchmark vertical/>', FRAMEWORKS)
    ).toEqual(FRAMEWORKS);
    expect(getBenchmarkedFrameworks('# Title', FRAMEWORKS)).toEqual([]);
  });
});
