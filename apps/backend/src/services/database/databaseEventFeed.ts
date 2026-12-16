import type { DatabaseEventAPI } from '@intlayer/backend-contract/database';
import {
  mapDatabaseJobToAPI,
  mapDatabaseMigrationToAPI,
} from '@utils/mapper/database';
import type {
  DatabaseJobDocument,
  DatabaseMigrationDocument,
  DatabaseScope,
} from '@/types/database.types';
import { listChangesSince, settleInterruptedWork } from './databaseJob.service';

/** Interval between two reads of the changes of a scope. */
const CHANGES_POLL_INTERVAL_MS = 1_000;

/** Interval between two checks for work a stopped server left running. */
const SETTLE_INTERVAL_MS = 60_000;

/** Changes a new subscriber receives first: the last minute. */
const INITIAL_WINDOW_MS = 60_000;

/** Receives the events of a scope. */
export type DatabaseEventListener = (event: DatabaseEventAPI) => void;

/** Shared reader of the changes of one scope, in this backend instance. */
type EventFeed = {
  listeners: Set<DatabaseEventListener>;
  since: Date;
  /** Last `updatedAt` sent per document, to send each change once. */
  sentVersions: Map<string, number>;
  isReading: boolean;
  pollTimer: ReturnType<typeof setInterval>;
  settleTimer: ReturnType<typeof setInterval>;
};

const feeds = new Map<string, EventFeed>();

const getScopeKey = (scope: DatabaseScope): string =>
  `${scope.projectId.toHexString()}:${scope.environmentId?.toHexString() ?? 'production'}`;

/** Events of changed jobs and migrations, oldest first. */
const toEvents = (
  jobs: DatabaseJobDocument[],
  migrations: DatabaseMigrationDocument[]
): { id: string; updatedAt: Date; event: DatabaseEventAPI }[] => [
  ...jobs.map((job) => ({
    id: job._id.toHexString(),
    updatedAt: job.updatedAt,
    event: { type: 'job', job: mapDatabaseJobToAPI(job) } as const,
  })),
  ...migrations.map((migration) => ({
    id: migration._id.toHexString(),
    updatedAt: migration.updatedAt,
    event: {
      type: 'migration',
      migration: mapDatabaseMigrationToAPI(migration),
    } as const,
  })),
];

/** Reads the changes of a scope once and sends them to every listener. */
const readFeed = async (
  scope: DatabaseScope,
  feed: EventFeed
): Promise<void> => {
  if (feed.isReading) return;

  feed.isReading = true;

  try {
    const { jobs, migrations } = await listChangesSince(scope, feed.since);

    for (const { id, updatedAt, event } of toEvents(jobs, migrations)) {
      const version = updatedAt.getTime();

      if (feed.sentVersions.get(id) === version) continue;

      feed.sentVersions.set(id, version);

      for (const listener of feed.listeners) listener(event);

      // `$gte` on the latest date: a change in the same millisecond is kept
      if (updatedAt > feed.since) feed.since = updatedAt;
    }
  } catch {
    // A failed read is retried at the next tick
  } finally {
    feed.isReading = false;
  }
};

/**
 * Follows the jobs and migrations of a scope (spec §11.1). Every listener of
 * a scope shares one read per second in this instance, however many CMS tabs
 * are open; the reads go to the database, so they see the work of every
 * instance. A new listener first receives the changes of the last minute.
 *
 * @param scope - Project and environment.
 * @param listener - Receives each change.
 * @returns The unsubscribe function.
 */
export const subscribeDatabaseEventFeed = (
  scope: DatabaseScope,
  listener: DatabaseEventListener
): (() => void) => {
  const key = getScopeKey(scope);
  let feed = feeds.get(key);

  if (!feed) {
    const newFeed: EventFeed = {
      listeners: new Set(),
      since: new Date(),
      sentVersions: new Map(),
      isReading: false,
      pollTimer: setInterval(
        () => void readFeed(scope, newFeed),
        CHANGES_POLL_INTERVAL_MS
      ),
      settleTimer: setInterval(
        () => void settleInterruptedWork(scope).catch(() => undefined),
        SETTLE_INTERVAL_MS
      ),
    };

    newFeed.pollTimer.unref?.();
    newFeed.settleTimer.unref?.();
    feed = newFeed;
    feeds.set(key, feed);
  }

  const currentFeed = feed;

  currentFeed.listeners.add(listener);

  // Recent changes for this listener only: a reload misses nothing
  void listChangesSince(scope, new Date(Date.now() - INITIAL_WINDOW_MS))
    .then(({ jobs, migrations }) => {
      if (!currentFeed.listeners.has(listener)) return;

      for (const { event } of toEvents(jobs, migrations)) listener(event);
    })
    .catch(() => undefined);

  return () => {
    currentFeed.listeners.delete(listener);

    if (currentFeed.listeners.size > 0) return;

    clearInterval(currentFeed.pollTimer);
    clearInterval(currentFeed.settleTimer);
    feeds.delete(key);
  };
};
