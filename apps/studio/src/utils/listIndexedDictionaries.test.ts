import { describe, expect, it } from 'bun:test';
import { listIndexedDictionaries } from './listIndexedDictionaries';

describe('listIndexedDictionaries', () => {
  it('lists the last updated dictionaries first', () => {
    expect(
      listIndexedDictionaries({
        first: { key: 'home', updatedAt: 1 },
        second: { key: 'pricing', updatedAt: 3 },
        third: { key: 'home', updatedAt: 2 },
      })
    ).toEqual([
      { id: 'second', key: 'pricing' },
      { id: 'third', key: 'home' },
      { id: 'first', key: 'home' },
    ]);
  });

  it('is empty while the index loads', () => {
    expect(listIndexedDictionaries(undefined)).toEqual([]);
  });
});
