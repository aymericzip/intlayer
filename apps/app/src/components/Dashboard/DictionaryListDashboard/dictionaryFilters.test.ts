import { describe, expect, it } from 'bun:test';
import {
  countDictionaryFilters,
  EMPTY_DICTIONARY_FILTER_PARAMS,
  parseDictionaryFilters,
  serializeLocations,
} from './dictionaryFilters';

describe('dictionaryFilters', () => {
  it('counts nothing without any filter', () => {
    const selection = parseDictionaryFilters(EMPTY_DICTIONARY_FILTER_PARAMS);

    expect(selection).toEqual({ locations: [], tags: [], types: [] });
    expect(countDictionaryFilters(selection)).toBe(0);
  });

  it('counts each selected value', () => {
    const selection = parseDictionaryFilters({
      location: 'both',
      tags: 'shop,blog',
      type: 'variant',
    });

    expect(selection.locations).toEqual(['remote', 'local']);
    expect(countDictionaryFilters(selection)).toBe(5);
  });

  it('ignores the filters hidden in the list', () => {
    const params = { location: 'local', tags: 'shop', type: 'variant' };

    expect(
      parseDictionaryFilters(params, { fixedTag: 'shop', kind: 'dictionary' })
    ).toEqual({ locations: ['local'], tags: [], types: [] });
  });

  it('round-trips the locations', () => {
    for (const location of ['none', 'remote', 'local', 'both']) {
      const { locations } = parseDictionaryFilters({
        location,
        tags: '',
        type: '',
      });

      expect(serializeLocations(locations)).toBe(location);
    }
  });
});
