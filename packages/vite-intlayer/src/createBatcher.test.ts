import { describe, expect, it, vi } from 'bun:test';
import { createBatcher } from './createBatcher';

/** Promise whose resolution is driven by the test. */
const createDeferred = (): {
  promise: Promise<void>;
  resolve: () => void;
} => {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
};

describe('createBatcher', () => {
  it('processes the items added in the same turn as one batch', async () => {
    const processBatch = vi.fn(async (_items: string[]) => undefined);
    const batcher = createBatcher(processBatch, (item) => item);

    await Promise.all([batcher.add('a'), batcher.add('b'), batcher.add('c')]);

    expect(processBatch).toHaveBeenCalledTimes(1);
    expect(processBatch).toHaveBeenCalledWith(['a', 'b', 'c']);
  });

  it('keeps the last item of a duplicated id', async () => {
    const processBatch = vi.fn(
      async (_items: { id: string; value: number }[]) => undefined
    );
    const batcher = createBatcher(processBatch, (item) => item.id);

    await Promise.all([
      batcher.add({ id: 'a', value: 1 }),
      batcher.add({ id: 'a', value: 2 }),
    ]);

    expect(processBatch).toHaveBeenCalledWith([{ id: 'a', value: 2 }]);
  });

  it('never runs two batches at the same time', async () => {
    const firstBatchGate = createDeferred();
    const calls: string[][] = [];
    let runningBatches = 0;
    let maxRunningBatches = 0;

    const batcher = createBatcher(
      async (items: string[]) => {
        calls.push(items);
        runningBatches++;
        maxRunningBatches = Math.max(maxRunningBatches, runningBatches);
        if (calls.length === 1) await firstBatchGate.promise;
        runningBatches--;
      },
      (item) => item
    );

    const firstAdd = batcher.add('a');
    // Let the first batch start, then queue items while it runs
    await new Promise((resolve) => setImmediate(resolve));
    await new Promise((resolve) => setImmediate(resolve));
    const secondAdd = batcher.add('b');
    const thirdAdd = batcher.add('c');

    firstBatchGate.resolve();
    await Promise.all([firstAdd, secondAdd, thirdAdd]);

    expect(calls).toEqual([['a'], ['b', 'c']]);
    expect(maxRunningBatches).toBe(1);
  });

  it('rejects the callers of a failed batch and still runs the next one', async () => {
    const processBatch = vi
      .fn<(items: string[]) => Promise<void>>()
      .mockRejectedValueOnce(new Error('build failed'))
      .mockResolvedValueOnce(undefined);
    const batcher = createBatcher(processBatch, (item) => item);

    await expect(batcher.add('a')).rejects.toThrow('build failed');
    await expect(batcher.add('b')).resolves.toBeUndefined();

    expect(processBatch).toHaveBeenLastCalledWith(['b']);
  });
});
