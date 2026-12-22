import type { DatabaseJobAPI } from '@intlayer/backend-contract/database';
import { useGetDatabaseJobs, useSession } from '@intlayer/design-system/api';

/** Finished translations kept under the running ones. */
const RECENT_JOB_COUNT = 5;

/** Statuses of a job that still moves. */
const ACTIVE_STATUSES: ReadonlySet<DatabaseJobAPI['status']> = new Set([
  'queued',
  'running',
  'paused',
]);

/**
 * Translation jobs of Intlayer Database in the session environment, for the
 * Translation Status panel next to the dictionary translations. Kept live by
 * the database events stream; empty without `databaseRecord:read`.
 */
export const useDatabaseTranslationJobs = (): {
  runningJobs: DatabaseJobAPI[];
  recentJobs: DatabaseJobAPI[];
} => {
  const { session } = useSession();
  const canReadRecords =
    session?.permissions?.includes('databaseRecord:read') ?? false;
  const jobsQuery = useGetDatabaseJobs(
    { type: 'translate' },
    { enabled: canReadRecords }
  );
  const jobs = canReadRecords ? (jobsQuery.data?.data?.jobs ?? []) : [];

  return {
    runningJobs: jobs.filter((job) => ACTIVE_STATUSES.has(job.status)),
    recentJobs: jobs
      .filter((job) => !ACTIVE_STATUSES.has(job.status))
      .slice(0, RECENT_JOB_COUNT),
  };
};
