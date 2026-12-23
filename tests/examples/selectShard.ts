const SHARD_PATTERN = /^(\d+)\/(\d+)$/;

/**
 * Keeps the items of one shard, written `<index>/<count>` from `1/4` to `4/4`.
 * Neighbours go to different shards: the slow apps of a framework are listed
 * together. Without a shard, every item is kept.
 */
export const selectShard = <Item>(items: Item[], shard?: string): Item[] => {
  if (!shard) return items;

  const [, index, count] = SHARD_PATTERN.exec(shard)?.map(Number) ?? [];
  if (!index || !count || index > count) {
    throw new Error(`Invalid shard "${shard}", expected "1/4" to "4/4"`);
  }

  return items.filter((_, position) => position % count === index - 1);
};
