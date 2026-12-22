import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';

// The server context refuses to load where a `window` exists
vi.stubGlobal('window', undefined);
const { awaitDictionary } = await import('./awaitDictionary');
const { IntlayerServerContext } = await import('./IntlayerServerProvider');
vi.unstubAllGlobals();

const loadedLocales: string[] = [];

/** Loader of one locale chunk, recording that it was requested. */
const createLoader = (locale: string) => async (): Promise<Dictionary> => {
  loadedLocales.push(locale);

  return { key: 'app', content: { title: `title ${locale}` }, locale };
};

const loaders = { en: createLoader('en'), fr: createLoader('fr') };

const bundledDictionary: Dictionary = {
  key: 'app',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'title en', fr: 'title fr' },
    },
  },
};

describe('awaitDictionary', () => {
  const contextStorage = IntlayerServerContext._storage;

  afterEach(() => {
    loadedLocales.length = 0;
    IntlayerServerContext._storage = contextStorage;
  });

  it('loads the chunk of the given locale alone', async () => {
    const content = await awaitDictionary(loaders, 'app', 'fr');

    expect(String(content?.title)).toBe('title fr');
    expect(loadedLocales).toEqual(['fr']);
  });

  it('reads the server context, then the fallback locale', async () => {
    const fallback = await awaitDictionary(loaders, 'app', undefined, 'fr');
    expect(String(fallback?.title)).toBe('title fr');

    IntlayerServerContext._storage = () => ({ value: 'en' });
    const fromContext = await awaitDictionary(loaders, 'app', undefined, 'fr');
    expect(String(fromContext?.title)).toBe('title en');
  });

  it('reads a bundled dictionary without loading', async () => {
    const content = await awaitDictionary(bundledDictionary, 'app', 'fr');

    expect(String(content?.title)).toBe('title fr');
    expect(loadedLocales).toEqual([]);
  });
});
