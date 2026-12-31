/** Requests to `intlayer live` give up after this delay. */
export const LIVE_REQUEST_TIMEOUT_MS = 5000;

type NextFetchScope = typeof globalThis & {
  /** Fetch before Next patched it to track the data of a render. */
  _nextOriginalFetch?: typeof fetch;
};

/**
 * Fetch used for live requests. On a Next server, the unpatched one: a live
 * request must neither be cached by Next nor turn a static route dynamic.
 */
export const getLiveFetch = (): typeof fetch | undefined => {
  const nextOriginalFetch = (globalThis as NextFetchScope)._nextOriginalFetch;

  if (typeof nextOriginalFetch === 'function') return nextOriginalFetch;

  return typeof globalThis.fetch === 'function' ? globalThis.fetch : undefined;
};

/**
 * Starts a timer that never keeps a Node process running.
 */
export const startUnrefTimer = (
  callback: () => void,
  delayMs: number
): ReturnType<typeof setTimeout> => {
  const timer = setTimeout(callback, delayMs);

  (timer as { unref?: () => void }).unref?.();

  return timer;
};

/**
 * Fetch with a timeout, without caching unless `init.cache` says otherwise.
 *
 * @returns The response, or `undefined` when fetch is unavailable.
 */
export const fetchLive = async (
  url: string,
  init: RequestInit = {}
): Promise<Response | undefined> => {
  const liveFetch = getLiveFetch();

  if (!liveFetch) return undefined;

  const abortController =
    typeof AbortController === 'undefined' ? undefined : new AbortController();
  const abortTimer = startUnrefTimer(
    () => abortController?.abort(),
    LIVE_REQUEST_TIMEOUT_MS
  );

  try {
    return await liveFetch(url, {
      cache: 'no-store',
      ...init,
      signal: abortController?.signal,
    });
  } finally {
    clearTimeout(abortTimer);
  }
};
