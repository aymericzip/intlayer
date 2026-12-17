import type { FlagValues } from '@intlayer/types/flag';

/** Path of the live sync server answering the current flag values. */
export const FLAG_VALUES_PATH = '/flags';

/** Minimum delay between two requests of the values. */
export const FLAG_REFRESH_INTERVAL_MS = 1000;

/** A request still unanswered after this delay is abandoned. */
const FLAG_REFRESH_TIMEOUT_MS = 3000;

export type CreateFlagRefreshOptions = {
  /** Minimum delay between two requests. */
  intervalMs?: number;
  /** Fetch implementation. Default: the global `fetch`. */
  fetchFunction?: typeof fetch;
};

/**
 * Whether a parsed response is a map of values.
 *
 * @param values - Parsed response body.
 */
const isFlagValues = (values: unknown): values is FlagValues =>
  Boolean(values) && typeof values === 'object' && !Array.isArray(values);

/**
 * Refreshes the values from `intlayer live` (`${liveSyncURL}/flags`) without
 * blocking: the caller keeps serving the current values, the response
 * replaces them for the next reads. At most one request in flight and one per
 * `intervalMs`; each request is abandoned after a few seconds, so no open
 * connection keeps a build or a script running.
 *
 * Used on servers, where a bundle holds the values of its build: the module
 * is cached once imported, and only the live server knows the CMS changes.
 *
 * @param liveSyncURL - `editor.liveSyncURL` of the configuration.
 * @param onValues - Called with the values received.
 * @param options - Interval and fetch implementation.
 * @returns Starts a refresh when the previous one is old enough.
 */
export const createFlagRefresh = (
  liveSyncURL: string,
  onValues: (values: FlagValues) => void,
  {
    intervalMs = FLAG_REFRESH_INTERVAL_MS,
    fetchFunction = globalThis.fetch,
  }: CreateFlagRefreshOptions = {}
): (() => void) => {
  const valuesURL = `${liveSyncURL.replace(/\/$/, '')}${FLAG_VALUES_PATH}`;
  let lastRefreshTime: number | undefined;
  let isRefreshing = false;

  return () => {
    if (isRefreshing || typeof fetchFunction !== 'function') return;

    const now = Date.now();

    if (lastRefreshTime !== undefined && now - lastRefreshTime < intervalMs) {
      return;
    }

    lastRefreshTime = now;
    isRefreshing = true;

    const abortController =
      typeof AbortController === 'undefined'
        ? undefined
        : new AbortController();
    const abortTimer = setTimeout(
      () => abortController?.abort(),
      FLAG_REFRESH_TIMEOUT_MS
    );
    // Node: the timer alone never keeps a script running
    (abortTimer as { unref?: () => void }).unref?.();

    fetchFunction(valuesURL, {
      cache: 'no-store',
      signal: abortController?.signal,
    })
      .then((response) => (response.ok ? response.json() : undefined))
      .then((values: unknown) => {
        if (isFlagValues(values)) onValues(values);
      })
      // Live server unreachable: keep the current values
      .catch(() => undefined)
      .finally(() => {
        clearTimeout(abortTimer);
        isRefreshing = false;
      });
  };
};
