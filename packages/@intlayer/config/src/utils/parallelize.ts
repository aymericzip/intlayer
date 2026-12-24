import { pLimit } from './pLimit';

/**
 * Runs `callback` on each item, at most `concurrency` at once, and resolves
 * with the results in the order of the items.
 *
 * Rejects with the first error, but the remaining items are still processed.
 */
export const parallelize = <Item, Result>(
  items: readonly Item[],
  callback: (item: Item) => PromiseLike<Result> | Result,
  concurrency = 10
): Promise<Result[]> => {
  const limit = pLimit(concurrency);

  return Promise.all(items.map((item) => limit(callback, item)));
};
