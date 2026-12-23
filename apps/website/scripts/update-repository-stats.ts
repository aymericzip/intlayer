/**
 * Extends `src/data/repositoryStats.json`: the monthly npm downloads, GitHub
 * commits and stars that the `<NpmDownloads>`, `<GithubCommits>` and
 * `<GithubStars>` tags of the docs compare. The build reads that file instead of calling npm and GitHub.
 *
 * Only the months missing since the last run are fetched, so most runs cost
 * nothing. A history that cannot be fetched keeps what it already holds, and
 * the next run resumes from there: a new package may need a few runs.
 *
 * Run it by hand and commit the result; the Docker build runs it too, before
 * `vite build`, so each deploy ships the last complete month.
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pLimit } from '@intlayer/config/utils';
import {
  appendMonths,
  createMonthlySeries,
  getLastCompleteMonthIndex,
  getLastMonthIndex,
  type MonthlySeries,
  type RepositoryStatsSnapshot,
  splitCommaList,
  toMonth,
  toMonthIndex,
} from '../src/utils/monthlySeries.ts';
import {
  fetchCommitHistory,
  fetchMonthlyDownloads,
  fetchStarHistory,
} from './fetchRepositoryStats.ts';

/** Markdown of every locale: a translation may name what English does not. */
const DOCS_DIRECTORIES = ['docs', 'blog', 'frequent_questions'].map((name) =>
  join(import.meta.dirname, '../../../docs', name)
);

const SNAPSHOT_PATH = join(
  import.meta.dirname,
  '../src/data/repositoryStats.json'
);

/** Doc files read at once, well under the open file limit. */
const MAX_PARALLEL_READS = 64;

/** Past this, npm down never stalls a build. */
const NPM_RETRY_BUDGET_MS = 2 * 60_000;

/** First month asked of npm for a package the snapshot lacks. */
const FIRST_NPM_MONTH = '2016-01';

const NPM_DOWNLOADS_TAG_PATTERN = /<NpmDownloads\b[^>]*?\bpackages="([^"]*)"/g;

const GITHUB_COMMITS_TAG_PATTERN =
  /<GithubCommits\b[^>]*?\brepositories="([^"]*)"/g;

const GITHUB_STARS_TAG_PATTERN =
  /<GithubStars\b[^>]*?\brepositories="([^"]*)"/g;

export type ComparedNames = {
  packageNames: string[];
  /** Repositories whose commits are compared. */
  repositories: string[];
  /** Repositories whose stars are compared. */
  starredRepositories: string[];
};

/** Every name listed by the tags of `pattern` in `markdown`. */
const extractTagNames = (markdown: string, pattern: RegExp): string[] =>
  [...markdown.matchAll(pattern)].flatMap(([, list]) => splitCommaList(list));

/** Packages and repositories compared by the tags of one doc. */
export const extractComparedNames = (markdown: string): ComparedNames => ({
  packageNames: extractTagNames(markdown, NPM_DOWNLOADS_TAG_PATTERN),
  repositories: extractTagNames(markdown, GITHUB_COMMITS_TAG_PATTERN),
  starredRepositories: extractTagNames(markdown, GITHUB_STARS_TAG_PATTERN),
});

/** Packages and repositories compared anywhere in the docs, sorted. */
const collectComparedNames = async (): Promise<ComparedNames> => {
  const limitRead = pLimit(MAX_PARALLEL_READS);
  const pathsByDirectory = await Promise.all(
    DOCS_DIRECTORIES.map(async (directory) =>
      (await readdir(directory, { recursive: true }))
        .filter((path) => path.endsWith('.md'))
        .map((path) => join(directory, path))
    )
  );

  const comparedNames = await Promise.all(
    pathsByDirectory
      .flat()
      .map((path) =>
        limitRead(async () =>
          extractComparedNames(await readFile(path, 'utf8'))
        )
      )
  );

  const collectSorted = (key: keyof ComparedNames): string[] =>
    [...new Set(comparedNames.flatMap((names) => names[key]))].sort();

  return {
    packageNames: collectSorted('packageNames'),
    repositories: collectSorted('repositories'),
    starredRepositories: collectSorted('starredRepositories'),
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

/** `series` extended to `lastMonthIndex` with what npm answers. */
const extendDownloads = async (
  packageName: string,
  series: MonthlySeries | undefined,
  lastMonthIndex: number,
  retryUntil: number
): Promise<MonthlySeries | null> => {
  const firstMonthIndex = series
    ? getLastMonthIndex(series) + 1
    : toMonthIndex(FIRST_NPM_MONTH);
  if (firstMonthIndex > lastMonthIndex) return series ?? null;

  const values = await fetchMonthlyDownloads(
    packageName,
    { firstMonthIndex, lastMonthIndex },
    retryUntil
  );

  return series
    ? appendMonths(series, values)
    : createMonthlySeries(firstMonthIndex, values);
};

/** The history up to `lastMonthIndex` read again, or `series` if it fails. */
const refreshHistory = async (
  repository: string,
  series: MonthlySeries | undefined,
  lastMonthIndex: number,
  fetchHistory: (
    repository: string,
    lastMonthIndex: number
  ) => Promise<MonthlySeries | null>
): Promise<MonthlySeries | null> => {
  if (series && getLastMonthIndex(series) >= lastMonthIndex) return series;

  return (await fetchHistory(repository, lastMonthIndex)) ?? series ?? null;
};

/** Series of each sorted name; those never fetched are left out. */
const collectSeries = async (
  names: string[],
  extendSeries: (name: string) => Promise<MonthlySeries | null>
): Promise<Record<string, MonthlySeries>> => {
  const entries = await Promise.all(
    names.map(async (name) => [name, await extendSeries(name)] as const)
  );

  return Object.fromEntries(
    entries.filter(
      (entry): entry is readonly [string, MonthlySeries] => entry[1] !== null
    )
  );
};

/** Names whose series is absent or stops before `lastMonthIndex`. */
export const getOutdatedNames = (
  names: string[],
  seriesByName: Record<string, MonthlySeries>,
  lastMonthIndex: number
): string[] =>
  names.filter((name) => {
    const series = seriesByName[name];
    return !series || getLastMonthIndex(series) < lastMonthIndex;
  });

/** One line per history, so a refresh reads as a diff. */
export const formatSnapshot = (snapshot: RepositoryStatsSnapshot): string => {
  const sections = Object.entries(snapshot).map(([source, seriesByName]) => {
    const lines = Object.entries(seriesByName).map(
      ([name, series]) =>
        `    ${JSON.stringify(name)}: ${JSON.stringify(series)}`
    );
    return `  ${JSON.stringify(source)}: {\n${lines.join(',\n')}\n  }`;
  });
  return `{\n${sections.join(',\n')}\n}\n`;
};

const updateRepositoryStats = async (): Promise<void> => {
  const startedAt = Date.now();
  const { packageNames, repositories, starredRepositories } =
    await collectComparedNames();
  const lastMonthIndex = getLastCompleteMonthIndex(startedAt);
  const previous = await readSnapshot();

  console.log(
    `⏳ Updating ${packageNames.length} npm packages and ${new Set([...repositories, ...starredRepositories]).size} GitHub repositories up to ${toMonth(lastMonthIndex)}`
  );

  const [npmDownloads, githubCommits, githubStars] = await Promise.all([
    collectSeries(packageNames, (packageName) =>
      extendDownloads(
        packageName,
        previous?.npmDownloads[packageName],
        lastMonthIndex,
        startedAt + NPM_RETRY_BUDGET_MS
      )
    ),
    collectSeries(repositories, (repository) =>
      refreshHistory(
        repository,
        previous?.githubCommits[repository],
        lastMonthIndex,
        fetchCommitHistory
      )
    ),
    collectSeries(starredRepositories, (repository) =>
      refreshHistory(
        repository,
        previous?.githubStars?.[repository],
        lastMonthIndex,
        fetchStarHistory
      )
    ),
  ]);
  const snapshot: RepositoryStatsSnapshot = {
    githubCommits,
    githubStars,
    npmDownloads,
  };

  await writeFile(SNAPSHOT_PATH, formatSnapshot(snapshot));

  const outdatedNames = [
    ...getOutdatedNames(packageNames, npmDownloads, lastMonthIndex),
    ...getOutdatedNames(repositories, githubCommits, lastMonthIndex),
    ...getOutdatedNames(starredRepositories, githubStars, lastMonthIndex),
  ];

  console.log(`Done in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`);

  if (outdatedNames.length > 0) {
    console.error(
      `✗ ${outdatedNames.length} incomplete histories, run again: ${outdatedNames.join(', ')}`
    );
    process.exitCode = 1;
  }
};

/** Importing this file (from the test) must not start an update. */
if (import.meta.main) {
  await updateRepositoryStats();
}
