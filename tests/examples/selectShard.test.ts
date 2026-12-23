import { describe, expect, it } from 'bun:test';
import { selectShard } from './selectShard.ts';

describe('selectShard', () => {
  const items = ['a', 'b', 'c', 'd', 'e'];

  it('keeps every item without a shard', () => {
    expect(selectShard(items)).toEqual(items);
    expect(selectShard(items, '')).toEqual(items);
  });

  it('puts each item in exactly one shard', () => {
    expect(selectShard(items, '1/3')).toEqual(['a', 'd']);
    expect(selectShard(items, '2/3')).toEqual(['b', 'e']);
    expect(selectShard(items, '3/3')).toEqual(['c']);
  });

  it('rejects a shard that would silently test nothing', () => {
    for (const shard of ['0/3', '4/3', '1', '1/0', 'one/two']) {
      expect(() => selectShard(items, shard)).toThrow('Invalid shard');
    }
  });
});
