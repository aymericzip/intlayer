import type { ConnectionOptions } from 'node:tls';
import { logger } from '@logger';
import { getRedisClient, isRedisEnabled } from '@utils/redis/connectRedis';
import { Queue, Worker } from 'bullmq';

/**
 * Background work of Intlayer Database. Plain ids only: any backend instance
 * rebuilds what it needs from the database, so the work survives a restart
 * and spreads over the instances.
 */
export type DatabaseWork =
  /** A `translate` job of `database_jobs`, already created. */
  | { kind: 'translate'; jobId: string }
  /** Auto-fill of the records of a table waiting for a translation. */
  | {
      kind: 'autoFill';
      projectId: string;
      environmentId: string | null;
      table: string;
      /** Member whose write triggered it: AI credits are metered for them. */
      requestedById: string;
    }
  /** Unfinished declarative migrations of a table. */
  | {
      kind: 'migrateTable';
      projectId: string;
      environmentId: string | null;
      table: string;
    };

/** Options of {@link enqueueDatabaseWork}. */
export type EnqueueDatabaseWorkOptions = {
  /**
   * Work with the same key, waiting or running, absorbs this one: several
   * writes within the delay produce one Auto-fill.
   */
  dedupeKey?: string;
  /** Milliseconds before the work starts. */
  delay?: number;
};

/** Runs one piece of work: set by `databaseWorker.ts` at startup. */
type DatabaseWorkProcessor = (work: DatabaseWork) => Promise<void>;

const databaseWorkQueueName = `database-work-${process.env.NODE_ENV}`;

/** Attempts of a work whose process stopped (BullMQ stalled job). */
const MAX_ATTEMPTS = 3;

/** Pieces of work running at once per backend instance. */
const WORKER_CONCURRENCY = 4;

let processor: DatabaseWorkProcessor | null = null;
let databaseWorkQueue: Queue<DatabaseWork> | null = null;
let databaseWorker: Worker<DatabaseWork> | null = null;

/** Work waiting in this process, by dedupe key (no Redis: one instance). */
const memoryPendingWork = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Sets the function running the work. Kept apart from the queue so the
 * services enqueue without importing the workers.
 *
 * @param databaseWorkProcessor - Runs one piece of work.
 */
export const setDatabaseWorkProcessor = (
  databaseWorkProcessor: DatabaseWorkProcessor
): void => {
  processor = databaseWorkProcessor;
};

/** Runs work in this process, logging its failure. */
const runInProcess = async (work: DatabaseWork): Promise<void> => {
  if (!processor) {
    logger.error('Database work dropped: no processor registered', { work });
    return;
  }

  try {
    await processor(work);
  } catch (error) {
    logger.error('Database work failed', { work, error });
  }
};

const getDatabaseWorkQueue = (): Queue<DatabaseWork> => {
  databaseWorkQueue ??= new Queue<DatabaseWork>(databaseWorkQueueName, {
    connection: getRedisClient() as unknown as ConnectionOptions,
  });

  return databaseWorkQueue;
};

/**
 * Queues background work. With Redis, a BullMQ job any instance may run,
 * retried when its process stops; without, a timer in this process.
 *
 * @param work - Work to run.
 * @param options - Dedupe key and delay.
 */
export const enqueueDatabaseWork = async (
  work: DatabaseWork,
  { dedupeKey, delay = 0 }: EnqueueDatabaseWorkOptions = {}
): Promise<void> => {
  if (isRedisEnabled()) {
    await getDatabaseWorkQueue().add(work.kind, work, {
      // BullMQ ignores a job whose id is already waiting or running, and
      // refuses a colon in it
      ...(dedupeKey ? { jobId: dedupeKey.replaceAll(':', '-') } : {}),
      delay,
      attempts: MAX_ATTEMPTS,
      backoff: { type: 'exponential', delay: 5_000 },
      // A job kept under its dedupe key would absorb every later one
      removeOnComplete: true,
      removeOnFail: true,
    });
    return;
  }

  if (dedupeKey && memoryPendingWork.has(dedupeKey)) return;

  const timer = setTimeout(() => {
    if (dedupeKey) memoryPendingWork.delete(dedupeKey);
    void runInProcess(work);
  }, delay);

  // Never keep the process alive for pending work
  timer.unref?.();

  if (dedupeKey) memoryPendingWork.set(dedupeKey, timer);
};

/**
 * Starts the BullMQ worker of this instance. Without Redis the work runs in
 * the process that queued it.
 */
export const startDatabaseWorkWorker = (): Worker<DatabaseWork> | null => {
  if (!isRedisEnabled()) return null;
  if (databaseWorker) return databaseWorker;

  databaseWorker = new Worker<DatabaseWork>(
    databaseWorkQueueName,
    async (job) => {
      if (!processor) throw new Error('No database work processor.');

      await processor(job.data);
    },
    {
      connection: getRedisClient() as unknown as ConnectionOptions,
      concurrency: WORKER_CONCURRENCY,
    }
  );

  databaseWorker.on('failed', (job, error) => {
    logger.error(`Database work ${job?.name} failed`, {
      work: job?.data,
      error,
    });
  });

  return databaseWorker;
};
