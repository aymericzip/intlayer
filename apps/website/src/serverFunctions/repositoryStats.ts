import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import repositoryStatsJson from '~/data/repositoryStats.json';
import { createKeyedRevalidatedMemo } from '~/utils/createRevalidatedMemo';
import {
  fetchCommitCount,
  fetchDailyDownloads,
} from '~/utils/fetchRepositoryStats';
import {
  type DownloadCountsByPeriod,
  getCommitCountsFromSnapshot,
  getDownloadCountsByPeriod,
  getDownloadCountsFromSnapshot,
  getLastCountedDay,
  getNpmFetchRange,
  type RepositoryCommitCount,
  type RepositoryStatsSnapshot,
} from '~/utils/repositoryStatsCounts';

/** Counts committed with the code, refreshed by `update:repository-stats`. */
const repositoryStatsSnapshot: RepositoryStatsSnapshot = repositoryStatsJson;

/** Entries kept per memo, the oldest is evicted first. */
const MAX_MEMOIZED_ENTRIES = 500;

/**
 * Names accepted per call. The longest comparison of the docs lists 11; the
 * bound keeps a crafted call from fanning out to the upstream APIs.
 */
const MAX_NAMES_PER_CALL = 20;

/** How long a resolved count is served from memory. */
const REVALIDATION_INTERVAL_MS = 24 * 60 * 60 * 1000;

/** `owner/name`, as GitHub allows them. Anything else never reaches the API. */
const GITHUB_REPOSITORY_PATTERN = /^[\w.-]+\/[\w.-]+$/;

/** npm package name, optionally scoped. */
const NPM_PACKAGE_PATTERN =
  /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

/**
 * Keys a fetcher by its argument and serves every visitor from the same result
 * for a day, so a popular doc page calls GitHub (60 unauthenticated requests
 * an hour) once a day rather than once per page view.
 */
const createDailyMemo = <Value>(
  fetchValue: (key: string) => Promise<Value | null>
): ((key: string) => Promise<Value | null>) =>
  createKeyedRevalidatedMemo(fetchValue, {
    revalidationIntervalMs: REVALIDATION_INTERVAL_MS,
    maxEntries: MAX_MEMOIZED_ENTRIES,
  });

/** Keeps the names matching `pattern`, at most {@link MAX_NAMES_PER_CALL}. */
const filterNames = (names: string[], pattern: RegExp): string[] =>
  names.filter((name) => pattern.test(name)).slice(0, MAX_NAMES_PER_CALL);

const fetchCommitCountCached = createDailyMemo(fetchCommitCount);
const fetchDailyDownloadsCached = createDailyMemo(fetchDailyDownloads);

/** Commit counts asked of GitHub. */
const fetchCommitCounts = ({
  data: { repositories },
}: {
  data: { repositories: string[] };
}): Promise<RepositoryCommitCount[]> =>
  Promise.all(
    repositories.map(async (repository) => ({
      repository,
      commitCount: await fetchCommitCountCached(repository),
    }))
  );

/**
 * Downloads of every package over every selectable period, asked of npm. Each
 * package costs one call, over the longest period, from which the shorter ones
 * are summed.
 */
const fetchDownloadCounts = async ({
  data: { packageNames },
}: {
  data: { packageNames: string[] };
}): Promise<DownloadCountsByPeriod> => {
  const fetchRange = getNpmFetchRange();

  const dailyDownloadsByPackage = await Promise.all(
    packageNames.map(async (packageName) => ({
      packageName,
      dailyDownloads: await fetchDailyDownloadsCached(
        `${fetchRange}/${packageName}`
      ),
    }))
  );

  return getDownloadCountsByPeriod(
    dailyDownloadsByPackage,
    getLastCountedDay(
      dailyDownloadsByPackage.map(({ dailyDownloads }) => dailyDownloads)
    )
  );
};

const validateRepositories = (data: { repositories: string[] }) => ({
  repositories: filterNames(data.repositories, GITHUB_REPOSITORY_PATTERN),
});

const validatePackageNames = (data: { packageNames: string[] }) => ({
  packageNames: filterNames(data.packageNames, NPM_PACKAGE_PATTERN),
});

/**
 * Commit count of each GitHub repository, for the doc comparison charts, read
 * from the committed snapshot: the build makes no call to GitHub.
 *
 * Baked at prerender (`staticFunctionMiddleware`): the chart suspends during
 * SSR, so the build runs this once per page and the browser reads the payload.
 */
export const loadCommitCounts = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator(validateRepositories)
  .handler(({ data: { repositories } }) =>
    getCommitCountsFromSnapshot(repositoryStatsSnapshot, repositories)
  );

/**
 * Commit counts asked of GitHub by the live server, for the repositories the
 * snapshot lacks (added to the docs since its last refresh).
 */
export const reloadCommitCounts = createServerFn({ method: 'GET' })
  .validator(validateRepositories)
  .handler(fetchCommitCounts);

/**
 * npm downloads of each package over every selectable period, for the doc
 * comparison charts, read from the committed snapshot: the build makes no
 * call to npm.
 *
 * All periods travel in one payload so that switching period never leaves the
 * prerendered data: the build bakes it like {@link loadCommitCounts}.
 */
export const loadDownloadCounts = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator(validatePackageNames)
  .handler(({ data: { packageNames } }) =>
    getDownloadCountsFromSnapshot(repositoryStatsSnapshot, packageNames)
  );

/**
 * Downloads asked of npm by the live server, for the packages the snapshot
 * lacks (added to the docs since its last refresh).
 */
export const reloadDownloadCounts = createServerFn({ method: 'GET' })
  .validator(validatePackageNames)
  .handler(fetchDownloadCounts);
