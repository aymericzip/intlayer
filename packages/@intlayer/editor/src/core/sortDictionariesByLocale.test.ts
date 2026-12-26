import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { sortDictionariesByLocale } from './sortDictionariesByLocale';

describe('sortDictionariesByLocale', () => {
  const english = { key: 'nav', locale: 'en' } as Dictionary;
  const french = { key: 'nav', locale: 'fr' } as Dictionary;
  const multilingual = { key: 'nav' } as Dictionary;

  it('puts the displayed locale first, then the multilingual ones', () => {
    expect(
      sortDictionariesByLocale([english, multilingual, french], 'fr')
    ).toEqual([french, multilingual, english]);
  });

  it('keeps the order of multilingual dictionaries', () => {
    const other = { ...multilingual, title: 'Other' };

    expect(sortDictionariesByLocale([multilingual, other], 'fr')).toEqual([
      multilingual,
      other,
    ]);
  });
});
