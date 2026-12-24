type QueueNode<Value> = {
  value: Value;
  next?: QueueNode<Value>;
};

/** FIFO queue backed by a linked list, so that `dequeue` stays O(1). */
class Queue<Value> {
  #head: QueueNode<Value> | undefined;
  #tail: QueueNode<Value> | undefined;
  #size = 0;

  get size(): number {
    return this.#size;
  }

  enqueue(value: Value): void {
    const node: QueueNode<Value> = { value };

    if (this.#tail) {
      this.#tail.next = node;
    } else {
      this.#head = node;
    }

    this.#tail = node;
    this.#size++;
  }

  dequeue(): Value | undefined {
    const node = this.#head;

    if (!node) return undefined;

    this.#head = node.next;
    this.#size--;

    // Do not retain the last value once the queue is empty
    if (!this.#head) this.#tail = undefined;

    return node.value;
  }

  clear(): void {
    this.#head = undefined;
    this.#tail = undefined;
    this.#size = 0;
  }
}

/** Runs functions through a shared concurrency limit. */
export type Limiter = {
  /** Runs `callback` as soon as a slot is free, and settles with its result. */
  <Arguments extends unknown[], Result>(
    callback: (...callbackArguments: Arguments) => PromiseLike<Result> | Result,
    ...callbackArguments: Arguments
  ): Promise<Result>;
  /** Number of functions currently running. */
  readonly activeCount: number;
  /** Number of functions waiting for a slot. */
  readonly pendingCount: number;
  /** Maximum number of functions running at once. Can be changed at any time. */
  concurrency: number;
  /** Drops the waiting functions. Their promises never settle. */
  clearQueue: () => void;
  /** Runs `callback` on each item, and resolves with the results in order. */
  map: <Item, Result>(
    items: readonly Item[],
    callback: (item: Item, index: number) => PromiseLike<Result> | Result
  ) => Promise<Result[]>;
  /** Resolves once nothing is running nor waiting. */
  onIdle: () => Promise<void>;
};

const validateConcurrency = (concurrency: number): void => {
  const isValid =
    concurrency === Number.POSITIVE_INFINITY ||
    (Number.isInteger(concurrency) && concurrency > 0);

  if (!isValid) {
    throw new TypeError('Expected `concurrency` to be a number from 1 and up');
  }
};

/**
 * Creates a limiter that runs at most `initialConcurrency` functions at once.
 *
 * Adapted from p-limit 7.3.3 (https://github.com/sindresorhus/p-limit), with
 * `onIdle` added.
 */
export const pLimit = (initialConcurrency: number): Limiter => {
  validateConcurrency(initialConcurrency);

  const queue = new Queue<() => void>();
  let concurrency = initialConcurrency;
  let activeCount = 0;
  let idleWaiters: (() => void)[] = [];

  const isIdle = (): boolean => activeCount === 0 && queue.size === 0;

  const notifyIfIdle = (): void => {
    if (!isIdle()) return;

    const waiters = idleWaiters;
    idleWaiters = [];

    for (const resolveWaiter of waiters) resolveWaiter();
  };

  const resumeNext = (): void => {
    if (activeCount >= concurrency) return;

    const start = queue.dequeue();

    if (!start) return;

    activeCount++;
    start();
  };

  const limit = <Arguments extends unknown[], Result>(
    callback: (...callbackArguments: Arguments) => PromiseLike<Result> | Result,
    ...callbackArguments: Arguments
  ): Promise<Result> =>
    new Promise<Result>((resolve) => {
      const run = async (): Promise<void> => {
        // The async wrapper turns a synchronous throw into a rejection
        const result = (async () => callback(...callbackArguments))();

        resolve(result);

        try {
          await result;
        } catch {
          // The rejection is reported to the caller through `resolve`
        }

        activeCount--;
        resumeNext();
        notifyIfIdle();
      };

      // Queue a promise resolver rather than `run`, so that `run` keeps the
      // async context (AsyncLocalStorage) of its caller
      new Promise<void>((start) => {
        queue.enqueue(start);
      }).then(run);

      resumeNext();
    });

  return Object.defineProperties(limit, {
    activeCount: { get: () => activeCount },
    pendingCount: { get: () => queue.size },
    concurrency: {
      get: () => concurrency,
      set: (newConcurrency: number) => {
        validateConcurrency(newConcurrency);
        concurrency = newConcurrency;

        queueMicrotask(() => {
          while (activeCount < concurrency && queue.size > 0) resumeNext();
        });
      },
    },
    clearQueue: {
      value: () => {
        queue.clear();
        notifyIfIdle();
      },
    },
    map: {
      value: <Item, Result>(
        items: readonly Item[],
        callback: (item: Item, index: number) => PromiseLike<Result> | Result
      ): Promise<Result[]> =>
        Promise.all(items.map((item, index) => limit(callback, item, index))),
    },
    onIdle: {
      value: (): Promise<void> =>
        isIdle()
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              idleWaiters.push(resolve);
            }),
    },
  }) as Limiter;
};
