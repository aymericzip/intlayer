import { describe, expect, it } from 'bun:test';
import {
  DICTIONARIES,
  getCompletion,
  KEY_COUNT,
  MISSING_KEYS,
  SAMPLE_LOCALES,
  searchDictionaries,
} from './samplePages';

describe('sample project', () => {
  it('computes the completion of one language and of the project', () => {
    expect(getCompletion(['en'], MISSING_KEYS)).toBe(1);
    expect(getCompletion(['ja'], MISSING_KEYS)).toBe(1 - 36 / KEY_COUNT);
    expect(getCompletion(SAMPLE_LOCALES, MISSING_KEYS)).toBe(
      1 - 48 / (4 * KEY_COUNT)
    );
  });

  it('searches in keys, titles and tags', () => {
    const getKeys = (search: string) =>
      searchDictionaries(DICTIONARIES, search).map(({ key }) => key);

    expect(getKeys('SHOP')).toEqual(['checkout', 'product-card']);
    expect(getKeys('hero')).toEqual(['hero-banner']);
    expect(getKeys('')).toHaveLength(DICTIONARIES.length);
    expect(getKeys('unknown')).toEqual([]);
  });
});
