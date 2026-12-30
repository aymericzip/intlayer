import type { IncomingMessage, ServerResponse } from 'node:http';
import { createPublicClient, type PublicClient } from '@intlayer/api/public';
import {
  LIVE_DATABASE_HEADER,
  LIVE_DATABASE_READS_PATH,
} from '@intlayer/core/live';
import type { IntlayerConfig } from '@intlayer/types/config';
import { LIVE_CORS_HEADERS } from './liveDictionaries';

/**
 * Longest life of a read. Changes drop it earlier: this only bounds what a lost
 * message would leave.
 */
const CACHE_DURATION_MS = 60_000;

/** Size of the cache: the oldest reads leave first. */
const MAX_CACHE_LENGTH = 32 * 1024 * 1024;
const MAX_CACHE_ENTRIES = 2000;

/**
 * Reads asked to the backend per minute. The visitors choose the queries: past
 * this, browsers ask the backend themselves, and the requests of `intlayer live`
 * keep their share of its rate limit.
 */
const MAX_BACKEND_READS_PER_MINUTE = 300;

const BACKEND_TIMEOUT_MS = 10_000;

/** `/api/public/database/<table>/records`, or one record. */
const READ_PATH_PATTERN = new RegExp(
  `^${LIVE_DATABASE_READS_PATH}/([^/?]+)/records(?:/[^/?]+)?(?:\\?|$)`
);

type BackendAnswer = { status: number; body: string };

type CachedRead = BackendAnswer & {
  /** Table read, or `null` for a read that includes others. */
  table: string | null;
  expiresAt: number;
};

export type LiveDatabaseReads = {
  /**
   * Answers a public read of a table, from the cache when possible.
   *
   * @returns Whether the request was answered.
   */
  handleRequest: (
    request: IncomingMessage,
    response: ServerResponse
  ) => boolean;
  /** Drops the reads of these tables, and those including other tables. */
  invalidate: (tables: string[]) => void;
  /**
   * Turns the cache on while the changes of Studio are received. It is emptied
   * each time: changes made while disconnected were missed.
   */
  setConnected: (isConnected: boolean) => void;
};

type LiveDatabaseReadsOptions = {
  /** For tests. */
  publicClient?: Pick<PublicClient, 'getToken'>;
  fetch?: typeof fetch;
};

/** Whether a read loads the records of other tables. */
const hasInclude = (url: string): boolean => {
  const parameters = new URL(url, 'http://localhost').searchParams;

  if (parameters.has('include')) return true;

  try {
    const query = JSON.parse(parameters.get('query') ?? '{}') as {
      include?: unknown;
    };

    return query.include !== undefined;
  } catch {
    return true;
  }
};

/**
 * Reads of the `publicRead` tables for the browser, kept in memory until one of
 * their tables changes.
 *
 * They are asked with the public token of this project, never with a token of
 * the visitor: every visitor gets the same answer, and none can store another
 * one. The records of a signed-in user never come here.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param options - Replacements for tests.
 */
export const createLiveDatabaseReads = (
  { auth }: Pick<IntlayerConfig, 'auth'>,
  options: LiveDatabaseReadsOptions = {}
): LiveDatabaseReads => {
  const backendURL = auth.backendURL?.replace(/\/+$/, '');
  const fetchBackend = options.fetch ?? fetch;
  const createClient = () =>
    options.publicClient ??
    createPublicClient({
      intlayerConfig: {
        auth: { clientId: auth.clientId, backendURL: auth.backendURL },
      },
    });
  let publicClient = createClient();

  /** In order of last use. */
  const cachedReads = new Map<string, CachedRead>();
  /** Requests in progress: the same reads at the same time share one. */
  const pendingReads = new Map<string, Promise<BackendAnswer | undefined>>();
  let cacheLength = 0;
  /** Increases on each change: a read started before is not stored. */
  let revision = 0;
  let isConnected = false;
  let minuteStartedAt = 0;
  let backendReadCount = 0;

  const removeRead = (url: string): void => {
    const cachedRead = cachedReads.get(url);

    if (!cachedRead) return;

    cacheLength -= cachedRead.body.length;
    cachedReads.delete(url);
  };

  const storeRead = (url: string, table: string, answer: BackendAnswer) => {
    removeRead(url);
    cachedReads.set(url, {
      ...answer,
      table: hasInclude(url) ? null : table,
      expiresAt: Date.now() + CACHE_DURATION_MS,
    });
    cacheLength += answer.body.length;

    for (const oldestUrl of cachedReads.keys()) {
      if (
        cacheLength <= MAX_CACHE_LENGTH &&
        cachedReads.size <= MAX_CACHE_ENTRIES
      ) {
        break;
      }
      removeRead(oldestUrl);
    }
  };

  const getCachedRead = (url: string): CachedRead | undefined => {
    const cachedRead = cachedReads.get(url);

    if (!cachedRead) return undefined;

    if (cachedRead.expiresAt <= Date.now()) {
      removeRead(url);
      return undefined;
    }

    // Last used, last removed
    cachedReads.delete(url);
    cachedReads.set(url, cachedRead);

    return cachedRead;
  };

  const canReadBackend = (): boolean => {
    const now = Date.now();

    if (now - minuteStartedAt >= 60_000) {
      minuteStartedAt = now;
      backendReadCount = 0;
    }
    backendReadCount += 1;

    return backendReadCount <= MAX_BACKEND_READS_PER_MINUTE;
  };

  /** Reads the backend, `undefined` when the browser should do it itself. */
  const readBackend = async (
    url: string,
    table: string,
    isRetry = false
  ): Promise<BackendAnswer | undefined> => {
    if (!backendURL || !canReadBackend()) return undefined;

    const startRevision = revision;
    const token = await publicClient.getToken();

    if (!token) return undefined;

    const response = await fetchBackend(`${backendURL}${url}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS),
    });

    if (response.status === 401 && !isRetry) {
      publicClient = createClient();
      return readBackend(url, table, true);
    }
    // Refused or down for this server, maybe not for the browser
    if ([401, 429].includes(response.status) || response.status >= 500) {
      return undefined;
    }

    const answer = { status: response.status, body: await response.text() };

    if (response.status === 200 && isConnected && startRevision === revision) {
      storeRead(url, table, answer);
    }

    return answer;
  };

  const answerRead = async (
    url: string,
    table: string,
    response: ServerResponse
  ): Promise<void> => {
    let answer: BackendAnswer | undefined = getCachedRead(url);
    const isCached = answer !== undefined;

    if (!answer) {
      // A read asked after a change never joins one started before it
      const pendingKey = `${revision}:${url}`;
      let pendingRead = pendingReads.get(pendingKey);

      if (!pendingRead) {
        pendingRead = readBackend(url, table)
          .catch(() => undefined)
          .finally(() => pendingReads.delete(pendingKey));
        pendingReads.set(pendingKey, pendingRead);
      }

      answer = await pendingRead;
    }

    if (!answer) {
      // Without the header, the browser asks the backend itself
      response.writeHead(503, {
        'Cache-Control': 'no-store',
        ...LIVE_CORS_HEADERS,
      });
      response.end();
      return;
    }

    response.writeHead(answer.status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...LIVE_CORS_HEADERS,
      [LIVE_DATABASE_HEADER]: isCached ? 'hit' : 'miss',
    });
    response.end(answer.body);
  };

  const clear = (): void => {
    cachedReads.clear();
    cacheLength = 0;
    revision += 1;
  };

  return {
    handleRequest: (request, response) => {
      const url = request.url ?? '';
      const table = READ_PATH_PATTERN.exec(url)?.[1];

      if (!table || request.method !== 'GET') return false;

      void answerRead(url, table, response);

      return true;
    },

    invalidate: (tables) => {
      const changedTables = new Set(tables);
      revision += 1;

      for (const [url, { table }] of cachedReads) {
        if (table === null || changedTables.has(table)) removeRead(url);
      }
    },

    setConnected: (nextIsConnected) => {
      isConnected = nextIsConnected;
      clear();
    },
  };
};
