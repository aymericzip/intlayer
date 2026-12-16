'use client';

import type {
  DatabaseEventAPI,
  DatabaseJobAPI,
} from '@intlayer/backend-contract/database';
import type { QueryClient } from '@tanstack/react-query';

/** Root of every database query key (`hooks/database.ts`). */
export const DATABASE_QUERY_KEY = 'database';

/** Shortest delay between two refreshes of the records of a table. */
const RECORDS_REFRESH_INTERVAL_MS = 2_000;

/** One shared stream per project and environment. */
type EventStream = {
  eventSource: EventSource;
  subscriberCount: number;
  isConnected: boolean;
  listeners: Set<() => void>;
  /** Tables whose records wait for a throttled refresh. */
  scheduledTables: Map<string, ReturnType<typeof setTimeout>>;
};

const eventStreams = new Map<string, EventStream>();

/** Scope of the query keys of a stream: `['database', projectId, envId]`. */
type StreamScope = readonly [typeof DATABASE_QUERY_KEY, unknown, unknown];

/** Refreshes the records of a table at most every two seconds. */
const scheduleRecordsRefresh = (
  stream: EventStream,
  queryClient: QueryClient,
  scope: StreamScope,
  table: string
): void => {
  if (stream.scheduledTables.has(table)) return;

  stream.scheduledTables.set(
    table,
    setTimeout(() => {
      stream.scheduledTables.delete(table);
      void queryClient.invalidateQueries({
        queryKey: [...scope, 'table', table],
      });
    }, RECORDS_REFRESH_INTERVAL_MS)
  );
};

/** Whether a job still moves. */
const isActiveJob = (job: DatabaseJobAPI): boolean =>
  job.status === 'queued' ||
  job.status === 'running' ||
  job.status === 'paused';

/**
 * Applies one event of the stream to the query cache: the job query gets the
 * new state at once, lists are refetched, and the records a translation
 * writes are refreshed (throttled).
 */
const applyDatabaseEvent = (
  stream: EventStream,
  queryClient: QueryClient,
  scope: StreamScope,
  event: DatabaseEventAPI
): void => {
  if (event.type === 'job') {
    const { job } = event;

    queryClient.setQueriesData<{ data?: { job: DatabaseJobAPI } | null }>(
      { queryKey: [...scope, 'job', job.id] },
      (previous) =>
        previous ? { ...previous, data: { ...previous.data, job } } : previous
    );
    void queryClient.invalidateQueries({ queryKey: [...scope, 'jobs'] });

    // A translation or an import writes records while it runs
    if (job.table) {
      scheduleRecordsRefresh(stream, queryClient, scope, job.table);
    }
    if (!isActiveJob(job)) {
      void queryClient.invalidateQueries({ queryKey: [...scope, 'tables'] });
    }
    return;
  }

  const { migration } = event;

  void queryClient.invalidateQueries({ queryKey: [...scope, 'migrations'] });
  scheduleRecordsRefresh(stream, queryClient, scope, migration.table);

  // The table reopens (or not) once its migrations end
  void queryClient.invalidateQueries({
    queryKey: [...scope, 'table', migration.table],
    exact: true,
  });
  void queryClient.invalidateQueries({ queryKey: [...scope, 'tables'] });
};

/** Inputs of {@link subscribeDatabaseEvents}. */
export type DatabaseEventsSubscription = {
  /** URL of `GET /api/database/events`. */
  url: string;
  scope: StreamScope;
  queryClient: QueryClient;
  /** Called when the connection state changes. */
  onChange: () => void;
};

/** Key of the stream of a scope. */
const getStreamKey = (scope: StreamScope): string =>
  `${String(scope[1])}:${String(scope[2])}`;

/**
 * Subscribes to the database events of a project and environment: one
 * `EventSource` is shared by every subscriber and closed with the last one.
 * The browser reconnects it by itself after a network error.
 *
 * @returns The unsubscribe function.
 */
export const subscribeDatabaseEvents = ({
  url,
  scope,
  queryClient,
  onChange,
}: DatabaseEventsSubscription): (() => void) => {
  const key = getStreamKey(scope);
  let stream = eventStreams.get(key);

  if (!stream) {
    const eventSource = new EventSource(url, { withCredentials: true });
    const newStream: EventStream = {
      eventSource,
      subscriberCount: 0,
      isConnected: false,
      listeners: new Set(),
      scheduledTables: new Map(),
    };

    const setConnected = (isConnected: boolean) => {
      if (newStream.isConnected === isConnected) return;

      newStream.isConnected = isConnected;

      for (const listener of newStream.listeners) listener();
    };

    eventSource.onopen = () => setConnected(true);
    eventSource.onerror = () => setConnected(false);
    eventSource.onmessage = (message) => {
      try {
        applyDatabaseEvent(
          newStream,
          queryClient,
          scope,
          JSON.parse(String(message.data)) as DatabaseEventAPI
        );
      } catch {
        // An event the client does not understand is ignored
      }
    };

    stream = newStream;
    eventStreams.set(key, stream);
  }

  const currentStream = stream;

  currentStream.subscriberCount += 1;
  currentStream.listeners.add(onChange);

  return () => {
    currentStream.subscriberCount -= 1;
    currentStream.listeners.delete(onChange);

    if (currentStream.subscriberCount > 0) return;

    currentStream.eventSource.close();

    for (const timer of currentStream.scheduledTables.values()) {
      clearTimeout(timer);
    }

    eventStreams.delete(key);
  };
};

/**
 * Whether the stream of a scope is connected: the hooks only poll while it
 * is not.
 */
export const isDatabaseEventsConnected = (scope: StreamScope): boolean =>
  eventStreams.get(getStreamKey(scope))?.isConnected ?? false;
