import { afterEach, describe, expect, it } from 'bun:test';
import {
  CLIENT_DICTIONARY_CHUNKS_GLOBAL,
  QUALIFIER_DYNAMIC_METADATA_KEY,
  QUALIFIER_DYNAMIC_TYPES_KEY,
} from '@intlayer/config/defaultValues';
import { getClientDictionaryChunkUrls } from './clientDictionaryChunks';

type Scope = typeof globalThis & { [key: string]: unknown };

const registerChunks = (chunks: unknown): void => {
  (globalThis as Scope)[CLIENT_DICTIONARY_CHUNKS_GLOBAL] = chunks;
};

describe('getClientDictionaryChunkUrls', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, CLIENT_DICTIONARY_CHUNKS_GLOBAL);
  });

  it('returns nothing until a build plugin registered the chunks', () => {
    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'about',
        contextLocale: 'en',
      })
    ).toEqual([]);
  });

  it('resolves the locale from the call, then from the provider', () => {
    registerChunks({
      about: { en: ['/assets/about-en.js'], fr: ['/assets/about-fr.js'] },
    });

    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'about',
        contextLocale: 'fr',
      })
    ).toEqual(['/assets/about-fr.js']);
    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'about',
        localeOrSelector: 'en',
        contextLocale: 'fr',
      })
    ).toEqual(['/assets/about-en.js']);
    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'about',
        localeOrSelector: { locale: 'en' },
        contextLocale: 'fr',
      })
    ).toEqual(['/assets/about-en.js']);
    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'about',
        localeOrSelector: { item: 1 },
        contextLocale: 'fr',
      })
    ).toEqual(['/assets/about-fr.js']);
    expect(getClientDictionaryChunkUrls({ dictionaryKey: 'about' })).toEqual(
      []
    );
    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'home',
        contextLocale: 'en',
      })
    ).toEqual([]);
  });

  it('prefixes file names recorded relative to the public root', () => {
    registerChunks({ about: { en: ['_nuxt/a.js', '_nuxt/b.js'] } });

    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'about',
        contextLocale: 'en',
      })
    ).toEqual(['/_nuxt/a.js', '/_nuxt/b.js']);
    expect(
      getClientDictionaryChunkUrls({
        dictionaryKey: 'about',
        contextLocale: 'en',
        publicRoot: 'https://cdn.example.com',
      })
    ).toEqual([
      'https://cdn.example.com/_nuxt/a.js',
      'https://cdn.example.com/_nuxt/b.js',
    ]);
  });

  it('returns each URL once per render when a render is given', () => {
    registerChunks({
      about: { en: ['/about-en.js', '/runtime.js'] },
      home: { en: ['/home-en.js', '/runtime.js'] },
    });
    const render = {};
    const read = (dictionaryKey: string, readRender?: object) =>
      getClientDictionaryChunkUrls({
        dictionaryKey,
        contextLocale: 'en',
        render: readRender,
      });

    expect(read('about', render)).toEqual(['/about-en.js', '/runtime.js']);
    expect(read('about', render)).toEqual([]);
    expect(read('home', render)).toEqual(['/home-en.js']);
    expect(read('home', {})).toEqual(['/home-en.js', '/runtime.js']);
    expect(read('home')).toEqual(['/home-en.js', '/runtime.js']);
  });
  it('resolves the entries a collection read targets', () => {
    registerChunks({
      faq: {
        [QUALIFIER_DYNAMIC_TYPES_KEY]: ['item'],
        [QUALIFIER_DYNAMIC_METADATA_KEY]: { en: ['/faq-index-en.js'] },
        en: {
          '2': ['/faq-2-en.js', '/runtime.js'],
          '1': ['/faq-1-en.js', '/runtime.js'],
        },
      },
    });
    const read = (localeOrSelector?: object) =>
      getClientDictionaryChunkUrls({
        dictionaryKey: 'faq',
        localeOrSelector,
        contextLocale: 'en',
      });

    expect(read()).toEqual(['/faq-1-en.js', '/runtime.js', '/faq-2-en.js']);
    expect(read({ item: 2 })).toEqual(['/faq-2-en.js', '/runtime.js']);
    expect(read({ metadataOnly: true })).toEqual(['/faq-index-en.js']);
    expect(read({ item: 3 })).toEqual([]);
    expect(read({ locale: 'fr' })).toEqual([]);
  });

  it('resolves the variant a read targets, from the call or the provider', () => {
    registerChunks({
      hero: {
        [QUALIFIER_DYNAMIC_TYPES_KEY]: ['variant'],
        en: {
          default: ['/hero-default-en.js'],
          promo: ['/hero-promo-en.js'],
        },
      },
    });
    const read = (
      localeOrSelector?: object,
      contextVariant?: Record<string, string> | string
    ) =>
      getClientDictionaryChunkUrls({
        dictionaryKey: 'hero',
        localeOrSelector,
        contextLocale: 'en',
        contextVariant,
      });

    expect(read()).toEqual(['/hero-default-en.js']);
    expect(read({ variant: 'promo' })).toEqual(['/hero-promo-en.js']);
    expect(read(undefined, { hero: 'promo' })).toEqual(['/hero-promo-en.js']);
    expect(read({ variant: 'default' }, 'promo')).toEqual([
      '/hero-default-en.js',
    ]);
    // A variant with no entry of its own falls back to the default entry
    expect(read({ variant: 'school' })).toEqual(['/hero-default-en.js']);
  });
});
