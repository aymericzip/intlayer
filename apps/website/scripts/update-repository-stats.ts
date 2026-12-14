/**
 * Refreshes `src/data/repositoryStats.json`: the npm downloads and GitHub
 * commit counts that the `<NpmDownloads>` and `<GithubCommits>` tags of the
 * docs compare. The build reads that file instead of calling the APIs.
 *
 * Each package and repository costs one call, whatever the number of pages
 * and locales naming it. A count that cannot be fetched keeps its previous
 * value, so a rate-limited run never empties a chart.
 *
 * Run it by hand and commit the result; the Docker build runs it too, before
 * `vite build`, so each deploy ships the counts of its day.
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pLimit } from '@intlayer/config/utils';
import {
  createDailyDownloadsFetcher,
  fetchCommitCount,
} from '../src/utils/fetchRepositoryStats.ts';
import {
  getLastCountedDay,
  getNpmFetchRange,
  mergeRepositoryStatsSnapshot,
  type RepositoryStatsSnapshot,
  splitCommaList,
  sumDownloadsByPeriod,
} from '../src/utils/repositoryStatsCounts.ts';

/** Markdown of every locale: a translation may name what English does not. */
const DOCS_DIRECTORY = join(import.meta.dirname, '../../../docs/docs');

const SNAPSHOT_PATH = join(
  import.meta.dirname,
  '../src/data/repositoryStats.json'
);

/** Doc files read at once, well under the open file limit. */
const MAX_PARALLEL_READS = 64;

/**
 * Retries outlasting npm's rate-limit window: a rejected call holds its queue
 * slot while it waits, which paces the whole run.
 */
const NPM_MAX_RETRY = 8;
const NPM_RETRY_DELAY_MS = 15_000;

/** Past this, a rejected call keeps its previous count, so npm down never stalls a build. */
const NPM_RETRY_BUDGET_MS = 2 * 60_000;

const NPM_DOWNLOADS_TAG_PATTERN = /<NpmDownloads\b[^>]*?\bpackages="([^"]*)"/g;

const GITHUB_COMMITS_TAG_PATTERN =
  /<GithubCommits\b[^>]*?\brepositories="([^"]*)"/g;

export type ComparedNames = {
  packageNames: string[];
  repositories: string[];
};

/** Every name listed by the tags of `pattern` in `markdown`. */
const extractTagNames = (markdown: string, pattern: RegExp): string[] =>
  [...markdown.matchAll(pattern)].flatMap(([, list]) => splitCommaList(list));

/** Packages and repositories compared by the tags of one doc. */
export const extractComparedNames = (markdown: string): ComparedNames => ({
  packageNames: extractTagNames(markdown, NPM_DOWNLOADS_TAG_PATTERN),
  repositories: extractTagNames(markdown, GITHUB_COMMITS_TAG_PATTERN),
});

/** Packages and repositories compared anywhere in the docs, sorted. */
const collectComparedNames = async (): Promise<ComparedNames> => {
  const limitRead = pLimit(MAX_PARALLEL_READS);
  const markdownPaths = (
    await readdir(DOCS_DIRECTORY, { recursive: true })
  ).filter((path) => path.endsWith('.md'));

  const comparedNames = await Promise.all(
    markdownPaths.map((path) =>
      limitRead(async () =>
        extractComparedNames(await readFile(join(DOCS_DIRECTORY, path), 'utf8'))
      )
    )
  );

  return {
    packageNames: [
      ...new Set(comparedNames.flatMap(({ packageNames }) => packageNames)),
    ].sort(),
    repositories: [
      ...new Set(comparedNames.flatMap(({ repositories }) => repositories)),
    ].sort(),
  };
};

/** The committed snapshot, `null` before the first run. */
const readSnapshot = async (): Promise<RepositoryStatsSnapshot | null> => {
  try {
    return JSON.parse(await readFile(SNAPSHOT_PATH, 'utf8'));
  } catch {
    return null;
  }
};

/** Counts how many of `values` are `null`. */
const countMissing = (values: Record<string, unknown>): number =>
  Object.values(values).filter((value) => value === null).length;

const updateRepositoryStats = async (): Promise<void> => {
  const startedAt = Date.now();
  const { packageNames, repositories } = await collectComparedNames();
  const fetchRange = getNpmFetchRange(startedAt);
  const fetchDailyDownloads = createDailyDownloadsFetcher({
    maxRetry: NPM_MAX_RETRY,
    retryDelayMs: NPM_RETRY_DELAY_MS,
    retryUntil: startedAt + NPM_RETRY_BUDGET_MS,
  });

  console.log(
    `⏳ Fetching ${packageNames.length} npm packages and ${repositories.length} GitHub repositories`
  );

  const [dailyDownloadEntries, commitEntries] = await Promise.all([
    Promise.all(
      packageNames.map(
        async (packageName) =>
          [
            packageName,
            await fetchDailyDownloads(`${fetchRange}/${packageName}`),
          ] as const
      )
    ),
    Promise.all(
      repositories.map(
        async (repository) =>
          [repository, await fetchCommitCount(repository)] as const
      )
    ),
  ]);

  const lastDay = getLastCountedDay(
    dailyDownloadEntries.map(([, dailyDownloads]) => dailyDownloads),
    startedAt
  );
  const refresh = {
    githubCommits: Object.fromEntries(commitEntries),
    npmDownloads: {
      lastDay,
      packages: Object.fromEntries(
        dailyDownloadEntries.map(([packageName, dailyDownloads]) => [
          packageName,
          dailyDownloads ? sumDownloadsByPeriod(dailyDownloads, lastDay) : null,
        ])
      ),
    },
  };
  const snapshot = mergeRepositoryStatsSnapshot(await readSnapshot(), refresh);

  await writeFile(SNAPSHOT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`);

  const failedPackageCount = countMissing(refresh.npmDownloads.packages);
  const failedRepositoryCount = countMissing(refresh.githubCommits);
  const absentCount =
    packageNames.length -
    Object.keys(snapshot.npmDownloads.packages).length +
    repositories.length -
    Object.keys(snapshot.githubCommits).length;

  console.log(
    `${failedPackageCount + failedRepositoryCount === 0 ? '✓' : '⚠️ '} npm ${packageNames.length - failedPackageCount}/${packageNames.length}, GitHub ${repositories.length - failedRepositoryCount}/${repositories.length} refreshed in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`
  );

  if (absentCount > 0) {
    // Never fetched: these charts fall back to the live server
    console.error(`   ✗ ${absentCount} counts missing from the snapshot`);
    process.exitCode = 1;
  }
};

/** Importing this file (from the test) only pulls in `extractComparedNames`. */
if (import.meta.main) {
  await updateRepositoryStats();
}
