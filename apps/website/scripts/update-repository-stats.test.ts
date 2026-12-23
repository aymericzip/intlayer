import { describe, expect, it } from 'bun:test';
import { toMonthIndex } from '../src/utils/monthlySeries.ts';
import { sumDownloadsByMonth } from './fetchRepositoryStats.ts';
import {
  extractComparedNames,
  formatSnapshot,
  getOutdatedNames,
} from './update-repository-stats.ts';

describe('extractComparedNames', () => {
  it('lists the names of every comparison tag, whatever its attribute order', () => {
    const markdown = [
      '<NpmDownloads packages="intlayer, next-intl" period="last-6-months" />',
      'Some text',
      '<GithubCommits repositories="aymericzip/intlayer,amannn/next-intl" />',
      '<NpmDownloads period="last-week" packages="@lingui/core" />',
      '<GithubStars repositories="i18next/i18next" />',
    ].join('\n');

    expect(extractComparedNames(markdown)).toEqual({
      packageNames: ['intlayer', 'next-intl', '@lingui/core'],
      repositories: ['aymericzip/intlayer', 'amannn/next-intl'],
      starredRepositories: ['i18next/i18next'],
    });
  });

  it('ignores other tags and docs without comparison', () => {
    expect(
      extractComparedNames('<I18nBenchmark packages="next-intl" />\n# Title')
    ).toEqual({
      packageNames: [],
      repositories: [],
      starredRepositories: [],
    });
  });
});

describe('sumDownloadsByMonth', () => {
  it('adds up the days of each month and ignores the others', () => {
    expect(
      sumDownloadsByMonth(
        [
          { day: '2025-12-31', downloads: 1 },
          { day: '2026-01-01', downloads: 2 },
          { day: '2026-01-31', downloads: 3 },
          { day: '2026-03-01', downloads: 4 },
        ],
        toMonthIndex('2026-01'),
        toMonthIndex('2026-02')
      )
    ).toEqual([5, 0]);
  });
});

describe('getOutdatedNames', () => {
  it('lists the histories that are absent or stop too early', () => {
    const seriesByName = {
      complete: { firstMonth: '2026-01', values: [1, 2] },
      late: { firstMonth: '2026-01', values: [1] },
    };

    expect(
      getOutdatedNames(
        ['complete', 'late', 'absent'],
        seriesByName,
        toMonthIndex('2026-02')
      )
    ).toEqual(['late', 'absent']);
  });
});

describe('formatSnapshot', () => {
  it('writes one history per line, as valid JSON', () => {
    const snapshot = {
      githubCommits: { 'owner/name': { firstMonth: '2026-01', values: [1] } },
      githubStars: { 'owner/name': { firstMonth: '2026-01', values: [5] } },
      npmDownloads: {
        first: { firstMonth: '2026-01', values: [1, 2] },
        second: { firstMonth: '2026-01', values: [3] },
      },
    };
    const text = formatSnapshot(snapshot);

    expect(JSON.parse(text)).toEqual(snapshot);
    expect(text.split('\n').length).toBe(13);
  });
});
