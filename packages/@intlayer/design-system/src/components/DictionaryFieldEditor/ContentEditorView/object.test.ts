// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import { getAvailableKey, renameKey } from './object';

describe('renameKey', () => {
  it('renames a key at the same position', () => {
    const renamed = renameKey({ first: 1, second: 2, third: 3 }, 'second', 'x');

    expect(Object.entries(renamed)).toEqual([
      ['first', 1],
      ['x', 2],
      ['third', 3],
    ]);
  });

  it('keeps the entry when the name does not change', () => {
    expect(renameKey({ first: 1 }, 'first', 'first')).toEqual({ first: 1 });
  });

  it('never overwrites another entry', () => {
    const record = { first: 'a', second: 'b' };

    expect(renameKey(record, 'first', 'second')).toBe(record);
  });
});

describe('getAvailableKey', () => {
  it('numbers the key once the name is taken', () => {
    expect(getAvailableKey({}, 'newKey')).toBe('newKey');
    expect(getAvailableKey({ newKey: '', 'newKey (1)': '' }, 'newKey')).toBe(
      'newKey (2)'
    );
  });
});
