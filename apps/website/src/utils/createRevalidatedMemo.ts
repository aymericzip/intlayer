/**
 * How long a failed (`null`) result is served before the upstream is called
 * again.
 *
 * Retrying on the very next call looks harmless, but every SSR request and
 * every prerendered page then waits for its own round trip once an API starts
 * failing — and GitHub answers unauthenticated callers past 60 requests an hour
 * with nothing but failures. A short cooldown lets a transient error heal
 * quickly while a rate limit costs one request a minute instead of one per page.
 */
export const DEFAULT_FAILURE_RETRY_INTERVAL_MS = 60 * 1000;

export type RevalidatedMemoOptions = {
  /** How long a resolved value stays fresh. */
  revalidationIntervalMs: number;
  /** How long a `null` result, or a rejection, is served before retrying. */
  failureRetryIntervalMs?: number;
  /** Keys kept at most; the oldest is evicted first. */
  maxEntries?: number;
};

type MemoizedValue<Value> = {
  readonly value: Promise<Value | null>;
  expiresAt: number;
};

/**
 * Whether TanStack Start is prerendering, which it flags in the build process
 * before the server bundle loads.
 *
 * A build renders thousands of pages in a few minutes and bakes whatever the
 * upstream answered into each of them, so the first answer — value or failure —
 * is kept for the whole build: one call per key, however many pages ask.
 */
const isPrerendering = (): boolean =>
  typeof process !== 'undefined' && process.env?.TSS_PRERENDERING === 'true';

/**
 * Wraps `fetchValue` in a process-wide memo keyed by its argument, so every
 * page, locale and visitor asking for the same key is answered from a single
 * upstream call.
 *
 * Concurrent callers share the call in flight. A resolved value is served for
 * `revalidationIntervalMs`, a failure (`null` or a rejection) for
 * `failureRetryIntervalMs` — and while prerendering, either one for the whole
 * build.
 *
 * @param fetchValue - Upstream call, resolving to `null` on failure.
 * @param options - Freshness and size limits of the memo.
 * @returns The memoized fetcher.
 */
export const createKeyedRevalidatedMemo = <Value>(
  fetchValue: (key: string) => Promise<Value | null>,
  {
    revalidationIntervalMs,
    failureRetryIntervalMs = DEFAULT_FAILURE_RETRY_INTERVAL_MS,
    maxEntries = Number.POSITIVE_INFINITY,
  }: RevalidatedMemoOptions
): ((key: string) => Promise<Value | null>) => {
  const memoizedValues = new Map<string, MemoizedValue<Value>>();

  const markAsFailed = (memoized: MemoizedValue<Value>) => {
    memoized.expiresAt = Date.now() + failureRetryIntervalMs;
  };

  return (key) => {
    const cached = memoizedValues.get(key);

    if (cached && (isPrerendering() || Date.now() < cached.expiresAt)) {
      return cached.value;
    }

    const memoized: MemoizedValue<Value> = {
      value: fetchValue(key),
      expiresAt: Date.now() + revalidationIntervalMs,
    };

    memoized.value.then(
      (value) => {
        if (value === null) markAsFailed(memoized);
      },
      () => markAsFailed(memoized)
    );

    memoizedValues.delete(key);
    memoizedValues.set(key, memoized);

    if (memoizedValues.size > maxEntries) {
      const oldestKey = memoizedValues.keys().next().value;
      if (oldestKey !== undefined) memoizedValues.delete(oldestKey);
    }

    return memoized.value;
  };
};

/**
 * Wraps `fetchValue` in a process-wide memo refreshed at most once per
 * `revalidationIntervalMs`, so every page, locale and visitor is answered from
 * a single upstream call. See {@link createKeyedRevalidatedMemo}.
 *
 * @param fetchValue - Upstream call, resolving to `null` on failure.
 * @param revalidationIntervalMs - How long a resolved value stays fresh.
 * @param failureRetryIntervalMs - How long a failure is served before retrying.
 * @returns The memoized fetcher.
 */
export const createRevalidatedMemo = <Value>(
  fetchValue: () => Promise<Value | null>,
  revalidationIntervalMs: number,
  failureRetryIntervalMs?: number
): (() => Promise<Value | null>) => {
  const getValue = createKeyedRevalidatedMemo(() => fetchValue(), {
    revalidationIntervalMs,
    failureRetryIntervalMs,
    maxEntries: 1,
  });

  return () => getValue('');
};
