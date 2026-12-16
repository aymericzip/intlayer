import { randomBytes } from 'node:crypto';
import type { DatabaseJobType } from '@intlayer/backend-contract/database';
import { DatabasePublicTokenModel } from '@schemas/databaseAccess.schema';
import {
  DatabaseJobModel,
  DatabaseMigrationModel,
} from '@schemas/databaseJob.schema';
import { GenericError } from '@utils/errors';
import { isRedisEnabled } from '@utils/redis/connectRedis';
import type { QueryFilter } from 'mongoose';
import type {
  DatabaseActor,
  DatabaseJobDocument,
  DatabaseJobStatus,
  DatabaseMigrationDocument,
  DatabasePublicTokenDocument,
  DatabaseRecordFailure,
  DatabaseScope,
} from '@/types/database.types';
import { pauseInterruptedMigrations } from './databaseMigration.service';
import { toRecordObjectId } from './filterToMongo';

/** Filter of the documents of a scope. */
const scopeFilter = (scope: DatabaseScope) => ({
  projectId: scope.projectId,
  environmentId: scope.environmentId,
});

/** Statuses of a job that has not ended. */
const ACTIVE_JOB_STATUSES: DatabaseJobStatus[] = [
  'queued',
  'running',
  'paused',
];

/** Inputs of {@link recordFinishedJob}. */
export type FinishedJobInput = {
  scope: DatabaseScope;
  type: DatabaseJobType;
  table?: string;
  processed: number;
  total: number;
  failures: DatabaseRecordFailure[];
  report?: Record<string, number>;
  actor: DatabaseActor;
};

/**
 * Records a job that ran within the request (import, end of an A/B test), so
 * the CMS shows its report like any background job.
 *
 * @returns The stored job.
 */
export const recordFinishedJob = async ({
  scope,
  failures,
  processed,
  total,
  actor,
  ...job
}: FinishedJobInput): Promise<DatabaseJobDocument> => {
  const created = await DatabaseJobModel.create({
    ...scopeFilter(scope),
    ...job,
    status:
      failures.length > 0 && processed === 0 && total > 0 ? 'failed' : 'done',
    processed,
    total,
    failures: failures.slice(0, 100),
    createdBy: actor,
  });

  return created.toObject<DatabaseJobDocument>();
};

/**
 * Jobs of a scope, newest first.
 *
 * @param scope - Project and environment.
 * @param filters - Table, types, unfinished jobs only.
 */
export const listJobs = async (
  scope: DatabaseScope,
  filters: { table?: string; types?: string[]; active?: boolean }
): Promise<DatabaseJobDocument[]> => {
  await failInterruptedJobs(scope);

  const filter: QueryFilter<DatabaseJobDocument> = {
    ...scopeFilter(scope),
    ...(filters.table ? { table: filters.table } : {}),
    ...(filters.types?.length
      ? { type: { $in: filters.types as DatabaseJobDocument['type'][] } }
      : {}),
    ...(filters.active ? { status: { $in: ACTIVE_JOB_STATUSES } } : {}),
  };

  return DatabaseJobModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean<DatabaseJobDocument[]>();
};

/**
 * One job of a scope.
 *
 * @throws GenericError `DATABASE_JOB_NOT_FOUND`.
 */
export const getJob = async (
  scope: DatabaseScope,
  jobId: string
): Promise<DatabaseJobDocument> => {
  await failInterruptedJobs(scope);

  const objectId = toRecordObjectId(jobId);
  const job = objectId
    ? await DatabaseJobModel.findOne({
        ...scopeFilter(scope),
        _id: objectId,
      }).lean<DatabaseJobDocument>()
    : null;

  if (!job) throw new GenericError('DATABASE_JOB_NOT_FOUND', { jobId });

  return job;
};

/** Status a job takes for each control action. */
const STATUS_BY_ACTION: Record<
  'pause' | 'resume' | 'cancel',
  DatabaseJobStatus
> = {
  pause: 'paused',
  resume: 'queued',
  cancel: 'cancelled',
};

/**
 * Pauses, resumes or cancels a job. A finished job is left as it is.
 *
 * @throws GenericError `DATABASE_JOB_NOT_FOUND`.
 */
export const controlJob = async (
  scope: DatabaseScope,
  jobId: string,
  action: 'pause' | 'resume' | 'cancel'
): Promise<DatabaseJobDocument> => {
  const job = await getJob(scope, jobId);

  if (!ACTIVE_JOB_STATUSES.includes(job.status)) return job;

  const status = STATUS_BY_ACTION[action];

  await DatabaseJobModel.updateOne({ _id: job._id }, { $set: { status } });

  return { ...job, status };
};

/**
 * Schema migrations of a scope, newest first.
 *
 * @param scope - Project and environment.
 * @param filters - Table and statuses.
 */
export const listMigrations = async (
  scope: DatabaseScope,
  filters: { table?: string; statuses?: string[] }
): Promise<DatabaseMigrationDocument[]> => {
  await pauseInterruptedMigrations(scope);

  const filter: QueryFilter<DatabaseMigrationDocument> = {
    ...scopeFilter(scope),
    ...(filters.table ? { table: filters.table } : {}),
    ...(filters.statuses?.length
      ? {
          status: {
            $in: filters.statuses as DatabaseMigrationDocument['status'][],
          },
        }
      : {}),
  };

  return DatabaseMigrationModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean<DatabaseMigrationDocument[]>();
};

/**
 * One migration of a scope.
 *
 * @throws GenericError `DATABASE_MIGRATION_NOT_FOUND`.
 */
export const getMigration = async (
  scope: DatabaseScope,
  migrationId: string
): Promise<DatabaseMigrationDocument> => {
  await pauseInterruptedMigrations(scope);

  const objectId = toRecordObjectId(migrationId);
  const migration = objectId
    ? await DatabaseMigrationModel.findOne({
        ...scopeFilter(scope),
        _id: objectId,
      }).lean<DatabaseMigrationDocument>()
    : null;

  if (!migration) {
    throw new GenericError('DATABASE_MIGRATION_NOT_FOUND', { migrationId });
  }

  return migration;
};

/**
 * Public token of an environment (spec §10.2.6), `null` before the first
 * rotation.
 *
 * @param scope - Project and environment.
 */
export const getPublicToken = (
  scope: DatabaseScope
): Promise<DatabasePublicTokenDocument | null> =>
  DatabasePublicTokenModel.findOne(
    scopeFilter(scope)
  ).lean<DatabasePublicTokenDocument>();

/**
 * Creates or replaces the public token of an environment: the previous one
 * stops working at once.
 *
 * @param scope - Project and environment.
 */
export const rotatePublicToken = async (
  scope: DatabaseScope
): Promise<DatabasePublicTokenDocument> => {
  const token = `ildb_${randomBytes(24).toString('base64url')}`;
  const updated = await DatabasePublicTokenModel.findOneAndUpdate(
    scopeFilter(scope),
    { $set: { token } },
    { upsert: true, new: true }
  ).lean<DatabasePublicTokenDocument>();

  if (!updated) throw new Error('The public token could not be stored.');

  return updated;
};

/**
 * A running translation job writes its progress after each record and every
 * few seconds while paused: past this delay, its process stopped.
 */
const STALE_JOB_DELAY_MS = 10 * 60 * 1000;

/**
 * Ends the translation jobs of a scope a stopped server left running: they
 * run in the process that started them, so nothing resumes them.
 *
 * @param scope - Project and environment.
 */
const failInterruptedJobs = async (scope: DatabaseScope): Promise<void> => {
  // BullMQ replays the work of a stopped process: only in-process work is lost
  if (isRedisEnabled()) return;

  await DatabaseJobModel.updateMany(
    {
      ...scopeFilter(scope),
      type: 'translate',
      status: { $in: ACTIVE_JOB_STATUSES },
      updatedAt: { $lt: new Date(Date.now() - STALE_JOB_DELAY_MS) },
    },
    {
      $set: { status: 'failed' },
      $push: { failures: { reason: 'JOB_INTERRUPTED' } },
    }
  );
};

/** Jobs and migrations of a scope changed since a date, oldest change first. */
export const listChangesSince = async (
  scope: DatabaseScope,
  since: Date
): Promise<{
  jobs: DatabaseJobDocument[];
  migrations: DatabaseMigrationDocument[];
}> => {
  const filter = { ...scopeFilter(scope), updatedAt: { $gte: since } };
  const [jobs, migrations] = await Promise.all([
    DatabaseJobModel.find(filter)
      .sort({ updatedAt: 1 })
      .limit(100)
      .lean<DatabaseJobDocument[]>(),
    DatabaseMigrationModel.find(filter)
      .sort({ updatedAt: 1 })
      .limit(100)
      .lean<DatabaseMigrationDocument[]>(),
  ]);

  return { jobs, migrations };
};

/**
 * Marks the work a stopped server left running: translation jobs fail,
 * migrations pause so the CMS can resume them.
 *
 * @param scope - Project and environment.
 */
export const settleInterruptedWork = async (
  scope: DatabaseScope
): Promise<void> => {
  await failInterruptedJobs(scope);
  await pauseInterruptedMigrations(scope);
};
