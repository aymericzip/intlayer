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

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** `YYYY-MM-DD` in UTC, the date format of the npm range endpoint. */
const toNpmDate = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * `start:end` range covering `period` and ending the day before `now`, the
 * last day npm has counted in full.
 */
export const getNpmDateRange = (
  period: NpmDownloadPeriod,
  now: number = Date.now()
): string => {
  const endDate = new Date(now - DAY_IN_MS);
  const startDate = new Date(
    endDate.getTime() - (NPM_DOWNLOAD_PERIOD_DAYS[period] - 1) * DAY_IN_MS
  );

  return `${toNpmDate(startDate)}:${toNpmDate(endDate)}`;
};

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
 * Counts of every period, each derived from the daily downloads a package had
 * over the {@link LONGEST_NPM_DOWNLOAD_PERIOD}, so a package costs one request
 * whatever the number of periods.
 */
export const getDownloadCountsByPeriod = (
  dailyDownloadsByPackage: {
    packageName: string;
    /** `null` when npm could not answer. */
    dailyDownloads: DailyDownloadCount[] | null;
  }[],
  now: number = Date.now()
): DownloadCountsByPeriod =>
  Object.fromEntries(
    NPM_DOWNLOAD_PERIODS.map((period) => {
      const dateRange = getNpmDateRange(period, now);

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
