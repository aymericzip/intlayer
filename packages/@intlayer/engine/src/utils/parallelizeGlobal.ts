import { type Limiter, pLimit } from '@intlayer/config/utils';

const DEFAULT_GLOBAL_CONCURRENCY = 10;
const DEFAULT_TASK_CONCURRENCY = 5;

/** Creates a getter for a process-wide limiter, reconfigured on demand. */
const createSharedLimiter = (defaultConcurrency: number) => {
  let sharedLimiter: Limiter | undefined;

  return (concurrency?: number): Limiter => {
    if (!sharedLimiter) {
      sharedLimiter = pLimit(concurrency ?? defaultConcurrency);
    } else if (concurrency !== undefined) {
      sharedLimiter.concurrency = concurrency;
    }

    return sharedLimiter;
  };
};

/** Limiter shared by the whole process, for atomic work such as AI calls. */
export const getGlobalLimiter = createSharedLimiter(DEFAULT_GLOBAL_CONCURRENCY);

/** Limits how many *tasks* run at once, independently from the AI calls. */
export const getTaskLimiter = createSharedLimiter(DEFAULT_TASK_CONCURRENCY);

/** Runs `callback` on each item through a limiter shared across the app. */
export const parallelizeGlobal = async <T, R>(
  items: T[],
  callback: (item: T, index: number) => Promise<R> = async (item) =>
    item as unknown as Promise<R>,
  options?: {
    /** Share a single limiter across the app. If omitted, uses global limiter. */
    limiter?: Limiter;
    /** If provided and no limiter is passed, configure the global limiter. */
    concurrency?: number;
    /**
     * Whether to wrap *each* callback run in the limiter.
     * - For orchestration (outer loops): set `false` (don't burn limiter slots).
     * - For atomic work (AI calls, writes): leave `true` (default).
     */
    wrapInLimiter?: boolean;
  }
): Promise<R[]> => {
  const limiter = options?.limiter ?? getGlobalLimiter(options?.concurrency);
  const wrap = options?.wrapInLimiter ?? true;

  const run = wrap
    ? <U>(fn: () => Promise<U>) => limiter(fn)
    : <U>(fn: () => Promise<U>) => fn();

  const promises = items.map((item, index) => run(() => callback(item, index)));
  return Promise.all(promises);
};
