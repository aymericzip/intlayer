import { describe, expect, it } from 'bun:test';
import {
  getDictionaryFilterTypes,
  getDictionaryQueryTypes,
  getMatchesListKind,
  getMatchesFilterTypes,
} from './dictionaryFilterType';

describe('getDictionaryFilterTypes', () => {
  it('classifies unqualified dictionaries as standard', () => {
    expect(getDictionaryFilterTypes({})).toEqual(['standard']);
  });

  it('classifies items, named and structured variants', () => {
    expect(getDictionaryFilterTypes({ item: 1 })).toEqual(['collection']);
    expect(getDictionaryFilterTypes({ variant: 'promo' })).toEqual(['variant']);
    expect(getDictionaryFilterTypes({ variant: { id: 'prod_1' } })).toEqual([
      'meta',
    ]);
    expect(getDictionaryFilterTypes({ item: 2, variant: 'promo' })).toEqual([
      'collection',
      'variant',
    ]);
  });
});

describe('getMatchesFilterTypes', () => {
  it('matches everything without active types', () => {
    expect(getMatchesFilterTypes({ item: 1 }, [])).toBe(true);
  });

  it('matches any of the active types', () => {
    expect(getMatchesFilterTypes({ variant: 'promo' }, ['variant'])).toBe(true);
    expect(getMatchesFilterTypes({}, ['variant'])).toBe(false);
  });
});

describe('dictionary list queries', () => {
  it('distinguishes named and structured variants on the server', () => {
    expect(getDictionaryQueryTypes('variant,meta', 'collection')).toBe(
      'named,meta'
    );
    expect(getDictionaryQueryTypes('variant', 'variant')).toBe('named');
    expect(getDictionaryQueryTypes('meta')).toBe('meta');
  });
  it('ignores a stale type on the plain list and unknown filters', () => {
    expect(getDictionaryQueryTypes('meta', 'dictionary')).toBeUndefined();
    expect(getDictionaryQueryTypes('unknown')).toBeUndefined();
  });
  it('keeps a qualified item in both sections but out of the plain list', () => {
    const item = { item: 0, variant: 'sale' };
    expect(getMatchesListKind(item, 'dictionary')).toBe(false);
    expect(getMatchesListKind(item, 'collection')).toBe(true);
    expect(getMatchesListKind(item, 'variant')).toBe(true);
  });
});
