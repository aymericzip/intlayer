import { describe, expect, it } from 'bun:test';
import { getMovedDictionaryKind } from './dictionaryKind';

describe('getMovedDictionaryKind', () => {
  it('follows a dictionary to the section of its new type', () => {
    expect(getMovedDictionaryKind({}, { variant: 'a' }, 'dictionary')).toBe(
      'variant'
    );
    expect(getMovedDictionaryKind({}, { item: 1 }, 'dictionary')).toBe(
      'collection'
    );
    expect(getMovedDictionaryKind({ variant: 'a' }, {}, 'variant')).toBe(
      'dictionary'
    );
  });

  it('stays while the section still lists the dictionary', () => {
    expect(
      getMovedDictionaryKind(
        { item: 1 },
        { item: 1, variant: 'a' },
        'collection'
      )
    ).toBeUndefined();
  });

  it('stays when the type did not change, whatever the section', () => {
    expect(
      getMovedDictionaryKind({ variant: 'a' }, { variant: 'b' }, 'dictionary')
    ).toBeUndefined();
  });
});
