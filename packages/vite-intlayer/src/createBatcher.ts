/** Awaitable batch queue returned by {@link createBatcher}. */
export type Batcher<Item> = {
  /**
   * Queues an item. Resolves once the batch holding it has been processed,
   * rejects with that batch's error.
   */
  add: (item: Item) => Promise<void>;
};

/**
 * Groups items added during the same turn of the event loop into one call of
 * `processBatch`, and resolves every caller once its batch is done.
 *
 * Batches never overlap: items added while a batch runs form the next one,
 * which starts when the current one settles. Unlike `createBatchDebounce`,
 * callers can await their item, which a bundler transform needs before it
 * hands back code importing what the batch writes.
 *
 * @param processBatch - Handles one batch of deduplicated items.
 * @param getItemId - Identity used to deduplicate items within a batch; the
 *                    last item added with a given id wins.
 */
export const createBatcher = <Item>(
  processBatch: (items: Item[]) => Promise<void>,
  getItemId: (item: Item) => string
): Batcher<Item> => {
  let pendingItems = new Map<string, Item>();
  let pendingBatch: Promise<void> | null = null;
  /** Last scheduled batch, settled or not: the next one starts after it. */
  let lastBatch: Promise<void> = Promise.resolve();

  const flush = async (): Promise<void> => {
    const items = [...pendingItems.values()];

    pendingItems = new Map();
    pendingBatch = null;

    await processBatch(items);
  };

  return {
    add: (item) => {
      pendingItems.set(getItemId(item), item);

      if (!pendingBatch) {
        const batch = lastBatch
          .catch(() => undefined)
          // Let the other items of this turn join before flushing
          .then(() => new Promise<void>((resolve) => setImmediate(resolve)))
          .then(flush);

        pendingBatch = batch;
        lastBatch = batch;
      }

      return pendingBatch;
    },
  };
};
