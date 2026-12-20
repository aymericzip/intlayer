import { describe, expect, it } from 'bun:test';
import { getDictionaryQualifierFilters } from './getDictionaryFiltersAndPagination';

describe('dictionary qualifier filters', () => {
  it('leaves an unscoped request unchanged', () => {
    expect(getDictionaryQualifierFilters(undefined, undefined)).toEqual([]);
  });
  it('excludes both qualifiers from the plain list', () => {
    expect(getDictionaryQualifierFilters('dictionary', undefined)).toEqual([
      { item: { $exists: false }, variant: { $exists: false } },
    ]);
  });
  it('intersects the section with a union of types without changing the search clause', () => {
    expect(getDictionaryQualifierFilters('collection', 'named,meta')).toEqual([
      { item: { $exists: true } },
      {
        $or: [
          { variant: { $type: 'string' } },
          { variant: { $type: 'object' } },
        ],
      },
    ]);
  });
  it('preserves the existing broad variant filter for API clients', () => {
    expect(getDictionaryQualifierFilters(undefined, ['variant'])).toEqual([
      { $or: [{ variant: { $exists: true } }] },
    ]);
  });
});
