import { describe, expect, it } from 'bun:test';
import { AsyncLocalStorage } from 'node:async_hooks';
import { setTimeout as delay } from 'node:timers/promises';
import { parallelize } from './parallelize';
import { pLimit } from './pLimit';

describe('pLimit', () => {
  it('never runs more functions than the concurrency', async () => {
    const limit = pLimit(3);
    let runningCount = 0;
    let highestRunningCount = 0;

    await limit.map(Array.from({ length: 20 }), async () => {
      runningCount++;
      highestRunningCount = Math.max(highestRunningCount, runningCount);
      await delay(1);
      runningCount--;
    });

    expect(highestRunningCount).toBe(3);
  });

  it('passes the arguments and reports the counts', async () => {
    const limit = pLimit(1);
    const results = [1, 2, 3].map((value) =>
      limit(async (left: number, right: number) => left + right, value, 10)
    );

    expect(limit.activeCount).toBe(1);
    expect(limit.pendingCount).toBe(2);
    expect(await Promise.all(results)).toEqual([11, 12, 13]);
  });

  it('frees the slot when a function rejects or throws', async () => {
    const limit = pLimit(1);
    const rejected = limit(async () => {
      throw new Error('rejected');
    });
    const thrown = limit((): string => {
      throw new Error('thrown');
    });
    const succeeded = limit(() => 'done');

    await expect(rejected).rejects.toThrow('rejected');
    await expect(thrown).rejects.toThrow('thrown');
    expect(await succeeded).toBe('done');
  });

  it('starts waiting functions when the concurrency is raised', async () => {
    const limit = pLimit(1);
    const results = limit.map([1, 2, 3], () => delay(5));

    limit.concurrency = 3;
    await Promise.resolve();
    await Promise.resolve();

    expect(limit.concurrency).toBe(3);
    expect(limit.activeCount).toBe(3);
    await results;
  });

  it('resolves onIdle once the running functions are finished', async () => {
    const limit = pLimit(2);
    let finishedCount = 0;

    for (let index = 0; index < 5; index++) {
      void limit(async () => {
        await delay(1);
        finishedCount++;
      });
    }

    await limit.onIdle();

    expect(finishedCount).toBe(5);
    expect(limit.activeCount).toBe(0);
    await limit.onIdle();
  });

  it('drops the waiting functions with clearQueue', async () => {
    const limit = pLimit(1);
    let startedCount = 0;

    for (let index = 0; index < 3; index++) {
      void limit(async () => {
        startedCount++;
        await delay(1);
      });
    }

    limit.clearQueue();
    await limit.onIdle();

    expect(startedCount).toBe(1);
  });

  it('keeps the async context of the caller', async () => {
    const storage = new AsyncLocalStorage<string>();
    const limit = pLimit(1);

    const results = ['first', 'second', 'third'].map((context) =>
      storage.run(context, () =>
        limit(async () => {
          await delay(1);
          return storage.getStore();
        })
      )
    );

    expect(await Promise.all(results)).toEqual(['first', 'second', 'third']);
  });

  it('refuses an invalid concurrency', () => {
    for (const concurrency of [0, -1, 1.5, Number.NaN]) {
      expect(() => pLimit(concurrency)).toThrow(TypeError);
    }
    expect(() => pLimit(Number.POSITIVE_INFINITY)).not.toThrow();
  });
});

describe('parallelize', () => {
  it('keeps the order of the items', async () => {
    const results = await parallelize(
      [5, 1, 3],
      async (duration) => {
        await delay(duration);
        return duration * 2;
      },
      2
    );

    expect(results).toEqual([10, 2, 6]);
  });

  it('processes the remaining items after a rejection', async () => {
    const processedItems: number[] = [];

    const results = parallelize(
      [1, 2, 3],
      async (item) => {
        if (item === 1) throw new Error('failed');
        processedItems.push(item);
      },
      1
    );

    await expect(results).rejects.toThrow('failed');
    await delay(5);
    expect(processedItems).toEqual([2, 3]);
  });
});
