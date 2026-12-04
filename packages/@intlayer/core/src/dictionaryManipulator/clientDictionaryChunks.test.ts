import { CLIENT_DICTIONARY_CHUNKS_GLOBAL } from '@intlayer/config/defaultValues';
import { afterEach, describe, expect, it } from 'vitest';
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
});
