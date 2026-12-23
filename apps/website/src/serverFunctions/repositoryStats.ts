import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import repositoryStatsJson from '~/data/repositoryStats.json';
import {
  type NamedSeries,
  pickSeries,
  type RepositoryStatsSnapshot,
} from '~/utils/monthlySeries';

/** Histories committed with the code, extended by `update:repository-stats`. */
const repositoryStatsSnapshot: RepositoryStatsSnapshot = repositoryStatsJson;

/**
 * Monthly npm downloads of each package, for the doc comparison charts.
 *
 * Baked at prerender (`staticFunctionMiddleware`): the chart suspends during
 * SSR, so the build runs this once per page and the browser reads the payload.
 */
export const loadDownloadHistories = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator((data: { packageNames: string[] }) => data)
  .handler(({ data: { packageNames } }): NamedSeries[] =>
    pickSeries(repositoryStatsSnapshot.npmDownloads, packageNames)
  );

/** Commits of each repository at the end of each month, baked likewise. */
export const loadCommitHistories = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator((data: { repositories: string[] }) => data)
  .handler(({ data: { repositories } }): NamedSeries[] =>
    pickSeries(repositoryStatsSnapshot.githubCommits, repositories)
  );

/** Stars of each repository at the end of each month, baked likewise. */
export const loadStarHistories = createServerFn({ method: 'GET' })
  .middleware([staticFunctionMiddleware])
  .validator((data: { repositories: string[] }) => data)
  .handler(({ data: { repositories } }): NamedSeries[] =>
    pickSeries(repositoryStatsSnapshot.githubStars, repositories)
  );
