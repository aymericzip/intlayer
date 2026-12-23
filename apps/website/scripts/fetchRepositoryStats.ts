import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import {
  extractErrorMessage,
  pLimit,
  retryManager,
} from '@intlayer/config/utils';
import {
  countByMonthEnd,
  type MonthlySeries,
  toMonth,
  toMonthIndex,
} from '../src/utils/monthlySeries.ts';
import {
  getStarHistoryUrl,
  interpolateStarHistory,
  parseStarHistorySvg,
} from './starHistoryChart.ts';

const execFileAsync = promisify(execFile);

const REQUEST_TIMEOUT_MS = 10_000;
const CLONE_TIMEOUT_MS = 2 * 60_000;
/** star-history.com samples a repository it has not cached yet. */
const STAR_HISTORY_TIMEOUT_MS = 45_000;
/** The dates of every commit of a repository, 11 bytes each. */
const GIT_LOG_MAX_BUFFER = 32 * 1024 * 1024;

/**
 * npm answers 429 beyond a few parallel calls. Packages are queued whole: with
 * npm's quota spent, some are complete rather than all barely started.
 */
const limitPackage = pLimit(4);
const limitClone = pLimit(6);
const limitStarHistory = pLimit(2);

/** npm serves 18 months per call at most. */
const NPM_MONTHS_PER_CALL = 17;

/**
 * npm rejects after about 25 calls in a short window: a rejected call holds
 * its queue slot while it waits, which paces the whole run.
 */
const NPM_MAX_RETRY = 8;
const NPM_RETRY_DELAY_MS = 15_000;

type NpmDownloadRange = {
  downloads?: { day: string; downloads: number }[];
};

/** An npm answer worth asking again: rate limiting or a server error. */
class RetryableNpmStatusError extends Error {
  constructor(readonly status: number) {
    super(`npm answered ${status}`);
  }
}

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

/** Sums daily downloads per month, from `firstMonthIndex` on. */
export const sumDownloadsByMonth = (
  dailyDownloads: { day: string; downloads: number }[],
  firstMonthIndex: number,
  lastMonthIndex: number
): number[] => {
  const values = Array.from(
    { length: lastMonthIndex - firstMonthIndex + 1 },
    () => 0
  );
  for (const { day, downloads } of dailyDownloads) {
    const offset = toMonthIndex(day) - firstMonthIndex;
    if (offset >= 0 && offset < values.length) values[offset] += downloads;
  }
  return values;
};

type MonthRange = { firstMonthIndex: number; lastMonthIndex: number };

/**
 * Downloads of each month of the range. Stops at the first call npm rejects,
 * so what is returned never has a gap and the next run resumes from there.
 *
 * @param retryUntil Instant after which a rejected call is no longer retried.
 */
export const fetchMonthlyDownloads = (
  packageName: string,
  { firstMonthIndex, lastMonthIndex }: MonthRange,
  retryUntil: number
): Promise<number[]> =>
  limitPackage(async () => {
    const fetchNpmRangeWithRetry = retryManager(fetchNpmRange, {
      maxRetry: NPM_MAX_RETRY,
      delay: NPM_RETRY_DELAY_MS,
      shouldRetry: (error) =>
        error instanceof RetryableNpmStatusError && Date.now() < retryUntil,
      // A retry is expected under a burst: only the final failure is logged
      onError: () => undefined,
    });
    const values: number[] = [];

    try {
      for (
        let startIndex = firstMonthIndex;
        startIndex <= lastMonthIndex;
        startIndex += NPM_MONTHS_PER_CALL
      ) {
        const endIndex = Math.min(
          startIndex + NPM_MONTHS_PER_CALL - 1,
          lastMonthIndex
        );
        // Day 0 of the next month is the last day of this one
        const lastDay = new Date(
          Date.UTC(Math.floor(endIndex / 12), (endIndex % 12) + 1, 0)
        )
          .toISOString()
          .slice(0, 10);
        const response: Response = await fetchNpmRangeWithRetry(
          `https://api.npmjs.org/downloads/range/${toMonth(startIndex)}-01:${lastDay}/${packageName}`
        );

        if (!response.ok) throw new Error(`npm answered ${response.status}`);

        const { downloads }: NpmDownloadRange = await response.json();
        if (!Array.isArray(downloads)) throw new Error('unexpected npm answer');

        values.push(...sumDownloadsByMonth(downloads, startIndex, endIndex));
      }
    } catch (error) {
      console.error(
        `Error fetching downloads of ${packageName}: ${extractErrorMessage(error)}`
      );
    }

    return values;
  });

/**
 * Total commits of a repository at the end of each month, read from a clone
 * holding the commits only. The GitHub API would need one call per month.
 */
export const fetchCommitHistory = (
  repository: string,
  lastMonthIndex: number
): Promise<MonthlySeries | null> =>
  limitClone(async () => {
    const directory = await mkdtemp(join(tmpdir(), 'commit-history-'));

    try {
      await execFileAsync(
        'git',
        [
          'clone',
          '--quiet',
          '--bare',
          '--single-branch',
          '--filter=tree:0',
          `https://github.com/${repository}.git`,
          directory,
        ],
        {
          timeout: CLONE_TIMEOUT_MS,
          // A missing repository must fail rather than ask for a login
          env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
        }
      );
      const { stdout } = await execFileAsync(
        'git',
        ['-C', directory, 'log', '--format=%cs', 'HEAD'],
        { maxBuffer: GIT_LOG_MAX_BUFFER }
      );

      return countByMonthEnd(
        stdout.split('\n').filter(Boolean),
        lastMonthIndex
      );
    } catch (error) {
      console.error(
        `Error reading the commits of ${repository}: ${extractErrorMessage(error)}`
      );
      return null;
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

/** Total stars of a repository at the end of each month. */
export const fetchStarHistory = (
  repository: string,
  lastMonthIndex: number
): Promise<MonthlySeries | null> =>
  limitStarHistory(async () => {
    try {
      const response = await fetch(getStarHistoryUrl(repository), {
        signal: AbortSignal.timeout(STAR_HISTORY_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new Error(`star-history.com answered ${response.status}`);
      }

      const samples = parseStarHistorySvg(await response.text());
      if (!samples) throw new Error('unreadable star-history.com chart');

      return interpolateStarHistory(samples, lastMonthIndex);
    } catch (error) {
      console.error(
        `Error reading the stars of ${repository}: ${extractErrorMessage(error)}`
      );
      return null;
    }
  });
