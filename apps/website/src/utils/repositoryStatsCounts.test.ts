import { describe, expect, it } from 'bun:test';
import {
  type DailyDownloadCount,
  type DownloadCountsByPeriod,
  getCommitCountsFromSnapshot,
  getDownloadCountsByPeriod,
  getDownloadCountsFromSnapshot,
  getLastCountedDay,
  getNpmDateRange,
  getNpmFetchRange,
  hasMissingCommitCount,
  hasMissingDownloadCount,
  mergeCommitCounts,
  mergeDownloadCounts,
  mergeRepositoryStatsSnapshot,
  type PeriodDownloads,
  type RepositoryStatsSnapshot,
  splitCommaList,
  sumDownloadsByPeriod,
  sumDownloadsInRange,
} from './repositoryStatsCounts';

/** 2026-12-13 at noon UTC: npm's last full day is then 2026-12-12. */
const NOW = Date.UTC(2026, 11, 13, 12);
const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** npm's last full day at {@link NOW}. */
const LAST_DAY = '2026-12-12';

/** One download a day over the `dayCount` days ending 2026-12-12. */
const createDailyDownloads = (dayCount: number): DailyDownloadCount[] =>
  Array.from({ length: dayCount }, (_, index) => ({
    day: new Date(NOW - (dayCount - index) * DAY_IN_MS)
      .toISOString()
      .slice(0, 10),
    downloads: 1,
  }));

describe('getNpmDateRange', () => {
  it('ends on the last full day and spans the period, both ends included', () => {
    expect(getNpmDateRange('last-week', LAST_DAY)).toBe(
      '2026-12-06:2026-12-12'
    );
    expect(getNpmDateRange('last-year', LAST_DAY)).toBe(
      '2025-12-13:2026-12-12'
    );
  });
});

describe('sumDownloadsInRange', () => {
  it('sums the days within the range only', () => {
    const dailyDownloads = [
      { day: '2026-12-05', downloads: 100 },
      { day: '2026-12-06', downloads: 1 },
      { day: '2026-12-12', downloads: 2 },
      { day: '2026-12-13', downloads: 100 },
    ];

    expect(sumDownloadsInRange(dailyDownloads, '2026-12-06:2026-12-12')).toBe(
      3
    );
  });
});

describe('getDownloadCountsByPeriod', () => {
  it('derives every period from one year of daily downloads', () => {
    const countsByPeriod = getDownloadCountsByPeriod(
      [
        { packageName: 'intlayer', dailyDownloads: createDailyDownloads(400) },
        { packageName: 'i18next', dailyDownloads: null },
      ],
      LAST_DAY
    );

    expect(countsByPeriod['last-week'].downloadCounts).toEqual([
      { packageName: 'intlayer', downloadCount: 7 },
      { packageName: 'i18next', downloadCount: null },
    ]);
    expect(countsByPeriod['last-month'].downloadCounts[0]?.downloadCount).toBe(
      30
    );
    expect(
      countsByPeriod['last-6-months'].downloadCounts[0]?.downloadCount
    ).toBe(182);
    expect(countsByPeriod['last-year'].downloadCounts[0]?.downloadCount).toBe(
      365
    );
    expect(countsByPeriod['last-year'].dateRange).toBe('2025-12-13:2026-12-12');
  });
});

const createCountsByPeriod = (
  downloadCount: number | null
): DownloadCountsByPeriod =>
  getDownloadCountsByPeriod(
    [
      {
        packageName: 'intlayer',
        dailyDownloads:
          downloadCount === null
            ? null
            : [{ day: '2026-12-12', downloads: downloadCount }],
      },
      {
        packageName: 'i18next',
        dailyDownloads: [{ day: '2026-12-12', downloads: 5 }],
      },
    ],
    LAST_DAY
  );

describe('hasMissingDownloadCount', () => {
  it('flags a failed payload and a missing count, not a complete payload', () => {
    expect(hasMissingDownloadCount(null)).toBe(true);
    expect(hasMissingDownloadCount(createCountsByPeriod(null))).toBe(true);
    expect(hasMissingDownloadCount(createCountsByPeriod(3))).toBe(false);
  });
});

describe('mergeDownloadCounts', () => {
  it('keeps the baked counts until a reload arrives', () => {
    const baked = createCountsByPeriod(null);

    expect(mergeDownloadCounts(baked, undefined)).toBe(baked);
    expect(mergeDownloadCounts(null, baked)).toBe(baked);
  });

  it('prefers the reloaded counts and fills their gaps from the baked ones', () => {
    const merged = mergeDownloadCounts(
      createCountsByPeriod(3),
      createCountsByPeriod(null)
    );

    expect(merged?.['last-week'].downloadCounts).toEqual([
      { packageName: 'intlayer', downloadCount: 3 },
      { packageName: 'i18next', downloadCount: 5 },
    ]);
    expect(
      mergeDownloadCounts(
        createCountsByPeriod(null),
        createCountsByPeriod(4)
      )?.['last-week'].downloadCounts[0]?.downloadCount
    ).toBe(4);
  });
});

describe('commit counts', () => {
  const repositories = ['aymericzip/intlayer', 'i18next/i18next'];

  it('flags a repository that is missing or has no count', () => {
    expect(hasMissingCommitCount([], repositories)).toBe(true);
    expect(
      hasMissingCommitCount(
        [
          { repository: 'aymericzip/intlayer', commitCount: 10 },
          { repository: 'i18next/i18next', commitCount: null },
        ],
        repositories
      )
    ).toBe(true);
    expect(
      hasMissingCommitCount(
        [
          { repository: 'aymericzip/intlayer', commitCount: 10 },
          { repository: 'i18next/i18next', commitCount: 20 },
        ],
        repositories
      )
    ).toBe(false);
  });

  it('prefers the reloaded counts and fills their gaps from the baked ones', () => {
    expect(
      mergeCommitCounts(
        [{ repository: 'aymericzip/intlayer', commitCount: 10 }],
        [
          { repository: 'aymericzip/intlayer', commitCount: null },
          { repository: 'i18next/i18next', commitCount: 20 },
        ]
      )
    ).toEqual([
      { repository: 'aymericzip/intlayer', commitCount: 10 },
      { repository: 'i18next/i18next', commitCount: 20 },
    ]);
  });
});

describe('splitCommaList', () => {
  it('trims the items and drops the empty ones', () => {
    expect(splitCommaList(' intlayer, ,next-intl ,')).toEqual([
      'intlayer',
      'next-intl',
    ]);
    expect(splitCommaList(undefined)).toEqual([]);
  });
});

/** Distinct counts per period, so a mixed-up period shows. */
const createPeriodDownloads = (weekCount: number): PeriodDownloads => ({
  'last-week': weekCount,
  'last-month': weekCount * 4,
  'last-6-months': weekCount * 26,
  'last-year': weekCount * 52,
});

const SNAPSHOT: RepositoryStatsSnapshot = {
  githubCommits: { 'aymericzip/intlayer': 10 },
  npmDownloads: {
    lastDay: '2026-12-12',
    packages: { intlayer: createPeriodDownloads(1) },
  },
};

describe('snapshot counts', () => {
  it('takes the latest day with downloads as the last one npm counted', () => {
    expect(
      getLastCountedDay(
        [
          null,
          [
            { day: '2026-12-12', downloads: 3 },
            { day: '2026-12-13', downloads: 0 },
          ],
          [{ day: '2026-12-11', downloads: 5 }],
        ],
        NOW
      )
    ).toBe('2026-12-12');
  });

  it('falls back to the day before now without any download', () => {
    expect(
      getLastCountedDay([null, [{ day: '2026-12-11', downloads: 0 }]], NOW)
    ).toBe('2026-12-12');
  });

  it('asks npm up to today, early enough for a year before an uncounted day', () => {
    expect(getNpmFetchRange(NOW)).toBe('2025-12-12:2026-12-13');
  });

  it('sums every period out of one year of daily downloads', () => {
    expect(sumDownloadsByPeriod(createDailyDownloads(400), LAST_DAY)).toEqual({
      'last-week': 7,
      'last-month': 30,
      'last-6-months': 182,
      'last-year': 365,
    });
  });

  it('serves the downloads of the snapshot over ranges ending on its last day', () => {
    const downloadCounts = getDownloadCountsFromSnapshot(SNAPSHOT, [
      'intlayer',
      'i18next',
      'constructor',
    ]);

    expect(downloadCounts['last-week']).toEqual({
      dateRange: '2026-12-06:2026-12-12',
      downloadCounts: [
        { packageName: 'intlayer', downloadCount: 1 },
        { packageName: 'i18next', downloadCount: null },
        { packageName: 'constructor', downloadCount: null },
      ],
    });
    expect(downloadCounts['last-year'].dateRange).toBe(
      getNpmDateRange('last-year', LAST_DAY)
    );
    expect(downloadCounts['last-year'].downloadCounts[0]?.downloadCount).toBe(
      52
    );
  });

  it('serves the commit counts of the snapshot, null when absent', () => {
    expect(
      getCommitCountsFromSnapshot(SNAPSHOT, [
        'aymericzip/intlayer',
        'i18next/i18next',
      ])
    ).toEqual([
      { repository: 'aymericzip/intlayer', commitCount: 10 },
      { repository: 'i18next/i18next', commitCount: null },
    ]);
  });
});

describe('mergeRepositoryStatsSnapshot', () => {
  it('takes the fresh counts and keeps the previous one where a fetch failed', () => {
    const snapshot = mergeRepositoryStatsSnapshot(SNAPSHOT, {
      githubCommits: { 'i18next/i18next': 20, 'aymericzip/intlayer': null },
      npmDownloads: {
        lastDay: '2026-12-13',
        packages: { 'next-intl': createPeriodDownloads(3), intlayer: null },
      },
    });

    expect(snapshot).toEqual({
      githubCommits: { 'aymericzip/intlayer': 10, 'i18next/i18next': 20 },
      npmDownloads: {
        lastDay: '2026-12-13',
        packages: {
          intlayer: createPeriodDownloads(1),
          'next-intl': createPeriodDownloads(3),
        },
      },
    });
    // Sorted keys keep the committed file's diff to the changed counts
    expect(Object.keys(snapshot.githubCommits)).toEqual([
      'aymericzip/intlayer',
      'i18next/i18next',
    ]);
  });

  it('drops what the docs no longer compare, and what never had a count', () => {
    expect(
      mergeRepositoryStatsSnapshot(SNAPSHOT, {
        githubCommits: { 'i18next/i18next': null },
        npmDownloads: { lastDay: '2026-12-13', packages: { i18next: null } },
      })
    ).toEqual({
      githubCommits: {},
      npmDownloads: { lastDay: '2026-12-12', packages: {} },
    });
  });

  it('keeps the previous last day when no download could be fetched', () => {
    const snapshot = mergeRepositoryStatsSnapshot(SNAPSHOT, {
      githubCommits: {},
      npmDownloads: { lastDay: '2026-12-13', packages: { intlayer: null } },
    });

    expect(snapshot.npmDownloads).toEqual(SNAPSHOT.npmDownloads);
  });

  it('starts from nothing before the first run', () => {
    expect(
      mergeRepositoryStatsSnapshot(null, {
        githubCommits: { 'aymericzip/intlayer': null },
        npmDownloads: { lastDay: '2026-12-13', packages: {} },
      })
    ).toEqual({
      githubCommits: {},
      npmDownloads: { lastDay: '2026-12-13', packages: {} },
    });
  });
});
