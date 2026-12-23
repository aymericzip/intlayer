import { readLiveBootSnapshot } from './liveBootSnapshot';
import { fetchLive, getLiveFetch, startUnrefTimer } from './liveFetch';
import { applyLiveState } from './liveStore';
import {
  getLiveSyncBaseURL,
  LIVE_ROUTE_PREFIX,
  isServerEnvironment,
  LIVE_EVENTS_PATH,
  LIVE_STATE_PATH,
  normalizeLiveStateTag,
  readInternalLiveSyncURL,
} from './liveSyncURL';
import type { LiveState } from './liveTypes';
import { createEventStreamParser } from './parseEventStream';

/** A server polls `/state` at most once per interval, on read. */
export const LIVE_SERVER_REFRESH_INTERVAL_MS = 1000;

/** Interval of the polling used without `EventSource` (React Native). */
export const LIVE_POLLING_INTERVAL_MS = 10_000;

export const LIVE_RECONNECT_INITIAL_DELAY_MS = 3000;

export const LIVE_RECONNECT_MAX_DELAY_MS = 60_000;

const resolvedPromise = /* @__PURE__ */ Promise.resolve();

let connectionRetainCount = 0;
let stopConnection: (() => void) | undefined;
let isServerConnectionStarted = false;
let isConnectionActive = true;
let pollingTimer: ReturnType<typeof setTimeout> | undefined;
let resumePolling: (() => void) | undefined;
let lastETag: string | undefined;
let lastRefreshTime: number | undefined;
let refreshPromise: Promise<void> | undefined;

const isLiveState = (value: unknown): value is LiveState =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const applyStateMessage = (data: string, tag: string | undefined): void => {
  try {
    const state: unknown = JSON.parse(data);

    if (isLiveState(state)) applyLiveState(state, normalizeLiveStateTag(tag));
  } catch {
    // Malformed message: keep the current state
  }
};

/**
 * Fetches `/state` (304 when unchanged) and applies it. Concurrent calls
 * share one request.
 *
 * @param options.force - Ignore the minimum interval between two requests.
 */
export const refreshLiveState = ({
  force = false,
}: { force?: boolean } = {}): Promise<void> => {
  const baseURL = getLiveSyncBaseURL();

  if (!baseURL) return resolvedPromise;
  if (refreshPromise) return refreshPromise;

  const now = Date.now();

  if (
    !force &&
    lastRefreshTime !== undefined &&
    now - lastRefreshTime < LIVE_SERVER_REFRESH_INTERVAL_MS
  ) {
    return resolvedPromise;
  }

  lastRefreshTime = now;

  refreshPromise = fetchLive(`${baseURL}${LIVE_STATE_PATH}`, {
    headers: lastETag ? { 'If-None-Match': lastETag } : {},
  })
    .then(async (response) => {
      if (response?.status !== 200) return;

      const state: unknown = await response.json();

      if (!isLiveState(state)) return;

      lastETag = response.headers.get('ETag') ?? undefined;
      applyLiveState(state, normalizeLiveStateTag(lastETag));
    })
    // Live server unreachable: keep the current state
    .catch(() => undefined)
    .finally(() => {
      refreshPromise = undefined;
    });

  return refreshPromise;
};

/**
 * Calls `connect` again after each failure, with a delay doubling up to the
 * maximum and reset by a successful connection.
 */
const createReconnection = (connect: () => void) => {
  let reconnectDelay = LIVE_RECONNECT_INITIAL_DELAY_MS;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  let isStopped = false;

  return {
    onConnected: () => {
      reconnectDelay = LIVE_RECONNECT_INITIAL_DELAY_MS;
    },
    onFailed: () => {
      if (isStopped) return;

      reconnectTimer = startUnrefTimer(connect, reconnectDelay);
      reconnectDelay = Math.min(
        reconnectDelay * 2,
        LIVE_RECONNECT_MAX_DELAY_MS
      );
    },
    stop: () => {
      isStopped = true;
      clearTimeout(reconnectTimer);
    },
    isStopped: () => isStopped,
  };
};

/** Browser: `EventSource` on `/events`. */
const connectEventSource = (eventsURL: string): (() => void) => {
  let eventSource: EventSource | undefined;

  const reconnection = createReconnection(() => connect());

  const connect = () => {
    eventSource = new EventSource(eventsURL);
    eventSource.onopen = reconnection.onConnected;
    eventSource.onmessage = ({ data, lastEventId }: MessageEvent<string>) =>
      applyStateMessage(data, lastEventId || undefined);
    eventSource.onerror = () => {
      // Take the retry over from the browser
      eventSource?.close();
      reconnection.onFailed();
    };
  };

  connect();

  return () => {
    reconnection.stop();
    eventSource?.close();
  };
};

/**
 * Server or runtime without `EventSource`: reads `/events` with fetch.
 * Falls back to polling when the response body cannot be streamed.
 */
const connectEventStream = (
  eventsURL: string,
  onStreamUnsupported: () => void
): (() => void) => {
  let abortController: AbortController | undefined;

  const reconnection = createReconnection(() => {
    connect().catch(() => undefined);
  });

  const connect = async () => {
    const liveFetch = getLiveFetch();

    if (!liveFetch) {
      onStreamUnsupported();
      return;
    }

    abortController =
      typeof AbortController === 'undefined'
        ? undefined
        : new AbortController();

    try {
      const response = await liveFetch(eventsURL, {
        headers: { Accept: 'text/event-stream' },
        cache: 'no-store',
        signal: abortController?.signal,
      });
      const reader = response.body?.getReader?.();

      if (!reader) {
        abortController?.abort();
        onStreamUnsupported();
        return;
      }

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      reconnection.onConnected();

      const decoder = new TextDecoder();
      const parseChunk = createEventStreamParser(({ data, id }) =>
        applyStateMessage(data, id)
      );

      for (;;) {
        const { done, value } = await reader.read();

        if (done) break;

        parseChunk(decoder.decode(value, { stream: true }));
      }
    } catch {
      // Closed or unreachable: reconnect below
    }

    if (!reconnection.isStopped()) reconnection.onFailed();
  };

  connect().catch(() => undefined);

  return () => {
    reconnection.stop();
    abortController?.abort();
  };
};

/** React Native and other runtimes without streaming: polls `/state`. */
const startPolling = (): (() => void) => {
  let isStopped = false;

  const poll = () => {
    clearTimeout(pollingTimer);
    pollingTimer = undefined;

    if (isStopped || !isConnectionActive) return;

    refreshLiveState({ force: true }).finally(() => {
      if (isStopped || !isConnectionActive) return;

      pollingTimer = startUnrefTimer(poll, LIVE_POLLING_INTERVAL_MS);
    });
  };

  resumePolling = poll;
  poll();

  return () => {
    isStopped = true;
    resumePolling = undefined;
    clearTimeout(pollingTimer);
    pollingTimer = undefined;
  };
};

/**
 * Whether response bodies can be streamed. React Native resolves `fetch`
 * only once the body is complete, which never happens for `/events`.
 */
const canStreamResponses = (): boolean =>
  typeof ReadableStream !== 'undefined' &&
  typeof TextDecoder !== 'undefined' &&
  !(typeof navigator !== 'undefined' && navigator.product === 'ReactNative');

const openConnection = (baseURL: string): (() => void) => {
  const eventsURL = `${baseURL}${LIVE_EVENTS_PATH}`;

  if (!isServerEnvironment() && typeof EventSource !== 'undefined') {
    return connectEventSource(eventsURL);
  }

  if (!canStreamResponses()) return startPolling();

  let stopTransport: () => void = () => undefined;

  stopTransport = connectEventStream(eventsURL, () => {
    stopTransport = startPolling();
  });

  return () => stopTransport();
};

/**
 * Keeps the connection to `intlayer live` open while at least one caller
 * holds it (subscribed hooks, flag listeners).
 *
 * @returns The function releasing it.
 */
export const retainLiveConnection = (): (() => void) => {
  const baseURL = getLiveSyncBaseURL();

  // A server render never holds a connection: see `onServerLiveRead`
  if (!baseURL || isServerEnvironment()) return () => undefined;

  connectionRetainCount++;

  if (connectionRetainCount === 1) stopConnection = openConnection(baseURL);

  let isReleased = false;

  return () => {
    if (isReleased) return;

    isReleased = true;
    connectionRetainCount--;

    if (connectionRetainCount === 0) {
      stopConnection?.();
      stopConnection = undefined;
    }
  };
};

/**
 * Pauses or resumes the polling, for an app sent to the background
 * (React Native `AppState`). Resuming fetches the state at once.
 */
export const setLiveConnectionActive = (isActive: boolean): void => {
  if (isConnectionActive === isActive) return;

  isConnectionActive = isActive;

  if (!isActive) {
    clearTimeout(pollingTimer);
    pollingTimer = undefined;
    return;
  }

  resumePolling?.();
};

/**
 * Called on each server read. Under `intlayer live` (URL in the environment),
 * reads the content it started with, then opens a lasting connection to
 * `/events` once; elsewhere, polls `/state`
 * at most once per second. Both serve the previous content meanwhile.
 */
export const onServerLiveRead = (): void => {
  if (isServerConnectionStarted) return;

  const internalURL = readInternalLiveSyncURL();

  if (internalURL) {
    isServerConnectionStarted = true;
    readLiveBootSnapshot();
    openConnection(`${internalURL}${LIVE_ROUTE_PREFIX}`);
    return;
  }

  refreshLiveState().catch(() => undefined);
};

/** Closes every connection and forgets the timings. For tests. */
export const resetLiveConnection = (): void => {
  stopConnection?.();
  stopConnection = undefined;
  connectionRetainCount = 0;
  isServerConnectionStarted = false;
  isConnectionActive = true;
  clearTimeout(pollingTimer);
  pollingTimer = undefined;
  resumePolling = undefined;
  lastETag = undefined;
  lastRefreshTime = undefined;
  refreshPromise = undefined;
};
