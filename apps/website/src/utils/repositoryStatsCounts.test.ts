import { describe, expect, it } from 'bun:test';
import {
  type DailyDownloadCount,
  type DownloadCountsByPeriod,
  getDownloadCountsByPeriod,
  getNpmDateRange,
  hasMissingCommitCount,
  hasMissingDownloadCount,
  mergeCommitCounts,
  mergeDownloadCounts,
  sumDownloadsInRange,
} from './repositoryStatsCounts';

/** 2026-12-13 at noon UTC: npm's last full day is then 2026-12-12. */
const NOW = Date.UTC(2026, 11, 13, 12);
const DAY_IN_MS = 24 * 60 * 60 * 1000;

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
    expect(getNpmDateRange('last-week', NOW)).toBe('2026-12-06:2026-12-12');
    expect(getNpmDateRange('last-year', NOW)).toBe('2025-12-13:2026-12-12');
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
      NOW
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
    NOW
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
