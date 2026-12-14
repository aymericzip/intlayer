/**
 * Length in days of each selectable period. npm only knows `last-week`,
 * `last-month` and `last-year` by name (`last-6-months` silently answers with
 * a single zero from 2015), so every period is counted over explicit dates.
 */
export const NPM_DOWNLOAD_PERIOD_DAYS = {
  'last-week': 7,
  'last-month': 30,
  'last-6-months': 182,
  'last-year': 365,
} as const;

export type NpmDownloadPeriod = keyof typeof NPM_DOWNLOAD_PERIOD_DAYS;

export const NPM_DOWNLOAD_PERIODS = Object.keys(
  NPM_DOWNLOAD_PERIOD_DAYS
) as NpmDownloadPeriod[];

/** The longest period: one request over it holds the days of every other. */
export const LONGEST_NPM_DOWNLOAD_PERIOD: NpmDownloadPeriod = 'last-year';

export type DailyDownloadCount = {
  /** `YYYY-MM-DD`, in UTC. */
  day: string;
  downloads: number;
};

export type PackageDownloadCount = {
  packageName: string;
  /** Downloads over the requested period, `null` when npm could not answer. */
  downloadCount: number | null;
};

export type PeriodDownloadCounts = {
  /** `start:end` the counts cover, both days included. */
  dateRange: string;
  downloadCounts: PackageDownloadCount[];
};

export type DownloadCountsByPeriod = Record<
  NpmDownloadPeriod,
  PeriodDownloadCounts
>;

export type RepositoryCommitCount = {
  /** `owner/name` of the repository. */
  repository: string;
  /** Commits on the default branch, `null` when GitHub could not answer. */
  commitCount: number | null;
};

/** Downloads of one package over every period. */
export type PeriodDownloads = Record<NpmDownloadPeriod, number>;

/**
 * Counts of every package and repository the docs compare, committed in
 * `src/data/repositoryStats.json`. The build reads them instead of calling
 * the APIs, and `scripts/update-repository-stats.ts` refreshes them.
 */
export type RepositoryStatsSnapshot = {
  /** Commits on the default branch of each `owner/name` repository. */
  githubCommits: Record<string, number>;
  npmDownloads: {
    /** Last day counted, `YYYY-MM-DD`: every period ends on it. */
    lastDay: string;
    packages: Record<string, PeriodDownloads>;
  };
};

/** What one refresh fetched, `null` where an API could not answer. */
export type RepositoryStatsRefresh = {
  githubCommits: Record<string, number | null>;
  npmDownloads: {
    lastDay: string;
    packages: Record<string, PeriodDownloads | null>;
  };
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** `YYYY-MM-DD` in UTC, the date format of the npm range endpoint. */
const toNpmDate = (date: Date): string => date.toISOString().slice(0, 10);

/** Splits a comma separated markdown attribute into trimmed, non-empty items. */
export const splitCommaList = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/** `record[key]` when the key is its own: `constructor` reads as missing. */
const getOwnValue = <Value>(
  record: Record<string, Value>,
  key: string
): Value | null => (Object.hasOwn(record, key) ? (record[key] as Value) : null);

/** `day` shifted by `dayCount` days, negative to go back. */
const shiftDay = (day: string, dayCount: number): string =>
  toNpmDate(new Date(Date.parse(day) + dayCount * DAY_IN_MS));

/**
 * Days npm may still answer 0 for: it counts a day hours after the day ends,
 * so just after midnight UTC both today and yesterday read 0.
 */
const NPM_UNCOUNTED_DAYS = 2;

/**
 * Range to ask npm for, ending today: the longest period plus the days npm may
 * not have counted yet. Whichever day npm counted last, the range holds a full
 * longest period ending on it.
 */
export const getNpmFetchRange = (now: number = Date.now()): string => {
  const today = toNpmDate(new Date(now));
  const dayCount =
    NPM_DOWNLOAD_PERIOD_DAYS[LONGEST_NPM_DOWNLOAD_PERIOD] + NPM_UNCOUNTED_DAYS;

  return `${shiftDay(today, 1 - dayCount)}:${today}`;
};

/** `start:end` covering `period` and ending on `lastDay`, both included. */
export const getNpmDateRange = (
  period: NpmDownloadPeriod,
  lastDay: string
): string =>
  `${shiftDay(lastDay, 1 - NPM_DOWNLOAD_PERIOD_DAYS[period])}:${lastDay}`;

/**
 * Last day npm has counted: the latest with downloads in any list, as npm
 * answers 0 for a day it has not counted yet. Without any download, the day
 * before `now`.
 */
export const getLastCountedDay = (
  dailyDownloadsLists: (DailyDownloadCount[] | null)[],
  now: number = Date.now()
): string =>
  dailyDownloadsLists
    .flatMap((dailyDownloads) => dailyDownloads ?? [])
    .reduce<string | null>(
      (lastDay, { day, downloads }) =>
        downloads > 0 && (lastDay === null || day > lastDay) ? day : lastDay,
      null
    ) ?? shiftDay(toNpmDate(new Date(now)), -1);

/** Sums the daily counts falling within `dateRange`, both ends included. */
export const sumDownloadsInRange = (
  dailyDownloads: DailyDownloadCount[],
  dateRange: string
): number => {
  const [startDay, endDay] = dateRange.split(':') as [string, string];

  return dailyDownloads.reduce(
    (total, { day, downloads }) =>
      day >= startDay && day <= endDay ? total + downloads : total,
    0
  );
};

/**
 * Counts of every period ending on `lastDay`, each derived from the daily
 * downloads of a package over {@link getNpmFetchRange}, so a package costs one
 * request whatever the number of periods.
 */
export const getDownloadCountsByPeriod = (
  dailyDownloadsByPackage: {
    packageName: string;
    /** `null` when npm could not answer. */
    dailyDownloads: DailyDownloadCount[] | null;
  }[],
  lastDay: string
): DownloadCountsByPeriod =>
  Object.fromEntries(
    NPM_DOWNLOAD_PERIODS.map((period) => {
      const dateRange = getNpmDateRange(period, lastDay);

      return [
        period,
        {
          dateRange,
          downloadCounts: dailyDownloadsByPackage.map(
            ({ packageName, dailyDownloads }) => ({
              packageName,
              downloadCount: dailyDownloads
                ? sumDownloadsInRange(dailyDownloads, dateRange)
                : null,
            })
          ),
        },
      ];
    })
  ) as DownloadCountsByPeriod;

/** Whether a package lacks its count, or the whole payload failed. */
export const hasMissingDownloadCount = (
  downloadCountsByPeriod: DownloadCountsByPeriod | null
): boolean =>
  downloadCountsByPeriod === null ||
  NPM_DOWNLOAD_PERIODS.some((period) =>
    downloadCountsByPeriod[period].downloadCounts.some(
      ({ downloadCount }) => downloadCount === null
    )
  );

/**
 * The `reloaded` counts, fresher than the `baked` ones, with any count still
 * missing from them taken from `baked`.
 */
export const mergeDownloadCounts = (
  baked: DownloadCountsByPeriod | null,
  reloaded: DownloadCountsByPeriod | null | undefined
): DownloadCountsByPeriod | null => {
  if (!reloaded) return baked;
  if (!baked) return reloaded;

  return Object.fromEntries(
    NPM_DOWNLOAD_PERIODS.map((period) => [
      period,
      {
        dateRange: reloaded[period].dateRange,
        downloadCounts: reloaded[period].downloadCounts.map(
          ({ packageName, downloadCount }) => ({
            packageName,
            downloadCount:
              downloadCount ??
              baked[period].downloadCounts.find(
                (bakedCount) => bakedCount.packageName === packageName
              )?.downloadCount ??
              null,
          })
        ),
      },
    ])
  ) as DownloadCountsByPeriod;
};

/** Whether a repository of `repositories` lacks its commit count. */
export const hasMissingCommitCount = (
  commitCounts: RepositoryCommitCount[],
  repositories: string[]
): boolean =>
  repositories.some(
    (repository) =>
      (commitCounts.find((commitCount) => commitCount.repository === repository)
        ?.commitCount ?? null) === null
  );

/** The `reloaded` commit counts, falling back to `baked` where still missing. */
export const mergeCommitCounts = (
  baked: RepositoryCommitCount[],
  reloaded: RepositoryCommitCount[] | undefined
): RepositoryCommitCount[] => {
  if (!reloaded) return baked;

  return reloaded.map(({ repository, commitCount }) => ({
    repository,
    commitCount:
      commitCount ??
      baked.find((bakedCount) => bakedCount.repository === repository)
        ?.commitCount ??
      null,
  }));
};

/** Downloads of every period ending on `lastDay`, out of the daily counts. */
export const sumDownloadsByPeriod = (
  dailyDownloads: DailyDownloadCount[],
  lastDay: string
): PeriodDownloads =>
  Object.fromEntries(
    NPM_DOWNLOAD_PERIODS.map((period) => [
      period,
      sumDownloadsInRange(dailyDownloads, getNpmDateRange(period, lastDay)),
    ])
  ) as PeriodDownloads;

/** Downloads of `packageNames` as the snapshot holds them, `null` if absent. */
export const getDownloadCountsFromSnapshot = (
  snapshot: RepositoryStatsSnapshot,
  packageNames: string[]
): DownloadCountsByPeriod =>
  Object.fromEntries(
    NPM_DOWNLOAD_PERIODS.map((period) => [
      period,
      {
        dateRange: getNpmDateRange(period, snapshot.npmDownloads.lastDay),
        downloadCounts: packageNames.map((packageName) => ({
          packageName,
          downloadCount:
            getOwnValue(snapshot.npmDownloads.packages, packageName)?.[
              period
            ] ?? null,
        })),
      },
    ])
  ) as DownloadCountsByPeriod;

/** Commits of `repositories` as the snapshot holds them, `null` if absent. */
export const getCommitCountsFromSnapshot = (
  snapshot: RepositoryStatsSnapshot,
  repositories: string[]
): RepositoryCommitCount[] =>
  repositories.map((repository) => ({
    repository,
    commitCount: getOwnValue(snapshot.githubCommits, repository),
  }));

/**
 * The `fresh` values sorted by key, a `null` one taken from `previous`. A key
 * absent from `fresh` is dropped: the docs no longer compare it.
 */
const fillFromPrevious = <Value>(
  fresh: Record<string, Value | null>,
  previous: Record<string, Value> = {}
): Record<string, Value> =>
  Object.fromEntries(
    Object.keys(fresh)
      .sort()
      .flatMap((key) => {
        const value = fresh[key] ?? getOwnValue(previous, key);

        return value === null ? [] : [[key, value]];
      })
  );

/**
 * The snapshot after a `refresh`: a count it could not fetch keeps its
 * `previous` value, so a rate-limited refresh never empties a chart. Such a
 * count is then dated `lastDay` too, though it ends on an earlier day.
 */
export const mergeRepositoryStatsSnapshot = (
  previous: RepositoryStatsSnapshot | null,
  refresh: RepositoryStatsRefresh
): RepositoryStatsSnapshot => {
  const hasFreshDownloads = Object.values(refresh.npmDownloads.packages).some(
    (periodDownloads) => periodDownloads !== null
  );

  return {
    githubCommits: fillFromPrevious(
      refresh.githubCommits,
      previous?.githubCommits
    ),
    npmDownloads: {
      lastDay:
        hasFreshDownloads || !previous
          ? refresh.npmDownloads.lastDay
          : previous.npmDownloads.lastDay,
      packages: fillFromPrevious(
        refresh.npmDownloads.packages,
        previous?.npmDownloads.packages
      ),
    },
  };
};
