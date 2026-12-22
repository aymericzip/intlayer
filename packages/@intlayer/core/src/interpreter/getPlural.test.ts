import { describe, expect, it } from 'bun:test';
import { getPlural } from './getPlural';

describe('getPlural', () => {
  const content = {
    '=0': 'No files',
    one: '{{count}} file',
    few: '{{count}} files (few)',
    other: '{{count}} files',
  };

  it('picks an exact count before the CLDR category', () => {
    expect(getPlural(content, 0, 'en')).toBe('No files');
    // French puts 0 in `one`: the exact key still wins
    expect(getPlural(content, 0, 'fr')).toBe('No files');
  });

  it('picks the CLDR category of the locale otherwise', () => {
    expect(getPlural(content, 1, 'en')).toBe('{{count}} file');
    expect(getPlural(content, 21, 'ru')).toBe('{{count}} file');
    expect(getPlural(content, 3, 'ru')).toBe('{{count}} files (few)');
  });

  it('falls back to `other` for a category without content', () => {
    expect(getPlural(content, 5, 'ru')).toBe('{{count}} files');
  });
});
