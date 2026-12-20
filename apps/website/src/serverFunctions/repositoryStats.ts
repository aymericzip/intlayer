import {
  extractErrorMessage,
  pLimit,
  retryManager,
} from '@intlayer/config/utils';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { createKeyedRevalidatedMemo } from '~/utils/createRevalidatedMemo';
import {
  type DailyDownloadCount,
  type DownloadCountsByPeriod,
  getDownloadCountsByPeriod,
  getNpmDateRange,
  LONGEST_NPM_DOWNLOAD_PERIOD,
  type RepositoryCommitCount,
} from '~/utils/repositoryStatsCounts';

/** Upper bound on each upstream call, so a stalled API cannot hang a doc. */
const REQUEST_TIMEOUT_MS = 5000;

/**
 * npm answers more than a few parallel calls with 429, and the prerender keeps
 * the first answer for the whole build. Calls are queued to this many at once,
 * across every page being rendered, and a rejected one is retried.
 */
const NPM_MAX_PARALLEL_CALLS = 4;
const NPM_MAX_RETRY = 3;
const NPM_RETRY_DELAY_MS = 2000;

/** An npm answer worth asking again: rate limiting or a server error. */
class RetryableNpmStatusError extends Error {
  constructor(readonly status: number) {
    super(`npm answered ${status}`);
  }
}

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

/**
 * Counts the commits of a repository's default branch. With one commit per
 * page, the page number of the `rel="last"` link is the commit count.
 */
const fetchCommitCount = async (repository: string): Promise<number | null> => {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${repository}/commits?per_page=1`,
      {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: { Accept: 'application/vnd.github+json' },
      }
    );

    if (!response.ok) {
      await response.body?.cancel();
      return null;
    }

    const lastPageMatch = response.headers
      .get('link')
      ?.match(/[?&]page=(\d+)>;\s*rel="last"/);

    if (lastPageMatch) {
      await response.body?.cancel();
      return Number(lastPageMatch[1]);
    }

    // No pagination: the repository holds at most one commit
    const commits: unknown[] = await response.json();
    return commits.length;
  } catch (error) {
    console.error(`Error fetching commit count of ${repository}:`, error);
    return null;
  }
};

type NpmDownloadRange = {
  downloads?: DailyDownloadCount[];
};

/** Queue shared by every npm call of the process. */
const limitNpmCall = /* @__PURE__ */ pLimit(NPM_MAX_PARALLEL_CALLS);

/** One npm call, throwing {@link RetryableNpmStatusError} when worth a retry. */
const fetchNpmRange = async (url: string): Promise<Response> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (response.status === 429 || response.status >= 500) {
    await response.body?.cancel();
    throw new RetryableNpmStatusError(response.status);
  }

  return response;
};

const fetchNpmRangeWithRetry = /* @__PURE__ */ retryManager(fetchNpmRange, {
  maxRetry: NPM_MAX_RETRY,
  delay: NPM_RETRY_DELAY_MS,
  // A timeout has already cost its full wait: only a rejection is asked again
  shouldRetry: (error) => error instanceof RetryableNpmStatusError,
  // A retry is expected under a burst: only the final failure is logged
  onError: () => undefined,
});

/** Daily downloads of `<start>:<end>/<package>`. */
const fetchDailyDownloads = async (
  rangeAndPackageName: string
): Promise<DailyDownloadCount[] | null> => {
  try {
    const response: Response = await limitNpmCall(() =>
      fetchNpmRangeWithRetry(
        `https://api.npmjs.org/downloads/range/${rangeAndPackageName}`
      )
    );

    if (!response.ok) {
      await response.body?.cancel();
      return null;
    }

    const range: NpmDownloadRange = await response.json();

    return Array.isArray(range.downloads) ? range.downloads : null;
  } catch (error) {
    // The message alone: Bun prints an error object with its minified source
    console.error(
      `Error fetching downloads of ${rangeAndPackageName}: ${extractErrorMessage(error)}`
    );
    return null;
  }
};

const fetchCommitCountCached = createDailyMemo(fetchCommitCount);
const fetchDailyDownloadsCached = createDailyMemo(fetchDailyDownloads);

const getCommitCounts = ({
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
 * Downloads of every package over every selectable period. Each package costs
 * one npm call, over the longest period, from which the shorter ones are
 * summed.
 */
const getDownloadCounts = async ({
  data: { packageNames },
}: {
  data: { packageNames: string[] };
}): Promise<DownloadCountsByPeriod> => {
  const now = Date.now();
  const longestDateRange = getNpmDateRange(LONGEST_NPM_DOWNLOAD_PERIOD, now);

  const dailyDownloadsByPackage = await Promise.all(
    packageNames.map(async (packageName) => ({
      packageName,
      dailyDownloads: await fetchDailyDownloadsCached(
        `${longestDateRange}/${packageName}`
      ),
    }))
  );

  return getDownloadCountsByPeriod(dailyDownloadsByPackage, now);
};

const validateRepositories = (data: { repositories: string[] }) => ({
  repositories: filterNames(data.repositories, GITHUB_REPOSITORY_PATTERN),
});

const validatePackageNames = (data: { packageNames: string[] }) => ({
  packageNames: filterNames(data.packageNames, NPM_PACKAGE_PATTERN),
});

/**
 * Commit count of each GitHub repository, for the doc comparison charts.
 *
 * Baked at prerender (`staticFunctionMiddleware`): the chart suspends during
 * SSR, so the build runs this once per page and the browser reads the payload.
 */
export const loadCommitCounts = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator(validateRepositories)
  .handler(getCommitCounts);

/**
 * {@link loadCommitCounts} asked of the live server instead of the prerender,
 * for the counts the build could not get.
 */
export const reloadCommitCounts = createServerFn({ method: 'GET' })
  .validator(validateRepositories)
  .handler(getCommitCounts);

/**
 * npm downloads of each package over every selectable period, for the doc
 * comparison charts.
 *
 * All periods travel in one payload so that switching period never leaves the
 * prerendered data: the build bakes it like {@link loadCommitCounts}.
 */
export const loadDownloadCounts = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator(validatePackageNames)
  .handler(getDownloadCounts);

/**
 * {@link loadDownloadCounts} asked of the live server instead of the
 * prerender, for the counts the build could not get.
 */
export const reloadDownloadCounts = createServerFn({ method: 'GET' })
  .validator(validatePackageNames)
  .handler(getDownloadCounts);
