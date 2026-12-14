import {
  extractErrorMessage,
  pLimit,
  retryManager,
} from '@intlayer/config/utils';
import type { DailyDownloadCount } from './repositoryStatsCounts';

/** Upper bound on each upstream call, so a stalled API cannot hang a caller. */
const REQUEST_TIMEOUT_MS = 5000;

/**
 * npm answers more than a few parallel calls with 429: calls are queued to
 * this many at once, across the process, and a rejected one is retried.
 */
const NPM_MAX_PARALLEL_CALLS = 4;

/** An npm answer worth asking again: rate limiting or a server error. */
class RetryableNpmStatusError extends Error {
  constructor(readonly status: number) {
    super(`npm answered ${status}`);
  }
}

/**
 * Counts the commits of a repository's default branch. With one commit per
 * page, the page number of the `rel="last"` link is the commit count.
 */
export const fetchCommitCount = async (
  repository: string
): Promise<number | null> => {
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
    // The message alone: Bun prints an error object with its minified source
    console.error(
      `Error fetching commit count of ${repository}: ${extractErrorMessage(error)}`
    );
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

type NpmRetryOptions = {
  maxRetry: number;
  retryDelayMs: number;
  /** Instant after which a rejected call is no longer retried. */
  retryUntil?: number;
};

/**
 * A fetcher of daily downloads retrying a rejected call `maxRetry` times.
 * npm rejects after about 25 calls in a short window, so a caller fetching
 * every package at once waits longer than one serving a visitor.
 */
export const createDailyDownloadsFetcher = ({
  maxRetry,
  retryDelayMs,
  retryUntil = Number.POSITIVE_INFINITY,
}: NpmRetryOptions): ((
  rangeAndPackageName: string
) => Promise<DailyDownloadCount[] | null>) => {
  const fetchNpmRangeWithRetry = retryManager(fetchNpmRange, {
    maxRetry,
    delay: retryDelayMs,
    // A timeout has already cost its full wait: only a rejection is asked again
    shouldRetry: (error) =>
      error instanceof RetryableNpmStatusError && Date.now() < retryUntil,
    // A retry is expected under a burst: only the final failure is logged
    onError: () => undefined,
  });

  /** Daily downloads of `<start>:<end>/<package>`, `null` if npm cannot answer. */
  return async (rangeAndPackageName) => {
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
      console.error(
        `Error fetching downloads of ${rangeAndPackageName}: ${extractErrorMessage(error)}`
      );
      return null;
    }
  };
};

/** Daily downloads for a visitor's request: a few quick retries. */
export const fetchDailyDownloads = /* @__PURE__ */ createDailyDownloadsFetcher({
  maxRetry: 3,
  retryDelayMs: 2000,
});
