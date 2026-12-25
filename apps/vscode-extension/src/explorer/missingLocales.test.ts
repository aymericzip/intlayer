import { describe, expect, it } from 'bun:test';
import type { Dictionary, IntlayerConfig } from '@intlayer/types';
import { getMissingLocales } from './missingLocales';

const internationalization = {
  locales: ['en', 'fr', 'es'],
  requiredLocales: ['en', 'fr'],
} as Pick<
  IntlayerConfig['internationalization'],
  'locales' | 'requiredLocales'
>;

describe('getMissingLocales', () => {
  it('separates the required locales from the others', () => {
    const dictionary: Dictionary = {
      key: 'hero',
      content: { title: { $t: { en: 'Hello' } } },
    };

    expect(getMissingLocales([dictionary], [], internationalization)).toEqual({
      all: ['fr', 'es'],
      required: ['fr'],
    });
  });

  it('ignores content without translations', () => {
    const dictionary: Dictionary = { key: 'hero', content: { size: 12 } };

    expect(getMissingLocales([dictionary], [], internationalization)).toEqual({
      all: [],
      required: [],
    });
  });

  it('checks per-locale dictionaries once merged', () => {
    const dictionaries: Dictionary[] = [
      { key: 'hero', locale: 'en', content: { title: 'Hello' } },
      { key: 'hero', locale: 'fr', content: { title: 'Bonjour' } },
    ];
    const mergedDictionary: Dictionary = {
      key: 'hero',
      content: { $t: { en: { title: 'Hello' }, fr: { title: 'Bonjour' } } },
    };

    expect(
      getMissingLocales(dictionaries, [mergedDictionary], internationalization)
    ).toEqual({ all: ['es'], required: [] });
  });

  it('rechecks a dictionary when the locales change', () => {
    const dictionary: Dictionary = {
      key: 'hero',
      content: { title: { $t: { en: 'Hello' } } },
    };

    getMissingLocales([dictionary], [], internationalization);

    expect(
      getMissingLocales([dictionary], [], {
        ...internationalization,
        locales: ['en'],
      } as typeof internationalization).all
    ).toEqual([]);
  });
});
