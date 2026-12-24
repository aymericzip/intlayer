import { afterEach, describe, expect, it, vi } from 'bun:test';
import { get } from 'svelte/store';

vi.mock('@intlayer/config/built', () => {
  const internationalization = { defaultLocale: 'en', locales: ['en', 'fr'] };
  const routing = {
    storage: { cookies: [], localStorage: [], sessionStorage: [] },
  };
  return {
    internationalization,
    routing,
    default: { internationalization, routing },
  };
});

vi.mock('./intlayerContext', () => ({
  getIntlayerContext: () => undefined,
}));

// Interpretation is covered elsewhere: expose the raw content.
vi.mock('../getDictionary', () => ({
  getDictionary: (dictionary: { content: unknown }) => dictionary.content,
}));

import { intlayerStore } from './intlayerStore';
import { useDictionaryDynamic } from './useDictionaryDynamic';

type MessageDictionary = { key: 'message'; content: { title: string } };

/** Loader map whose chunks resolve only when the test says so. */
const createDeferredLoaders = () => {
  const resolvers = new Map<string, (dictionary: MessageDictionary) => void>();
  const createLoader = (locale: string) => () =>
    new Promise<MessageDictionary>((resolve) => {
      resolvers.set(locale, resolve);
    });

  return {
    loaders: { en: createLoader('en'), fr: createLoader('fr') },
    resolve: (locale: string, title: string) =>
      resolvers.get(locale)?.({ key: 'message', content: { title } }),
  };
};

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useDictionaryDynamic', () => {
  afterEach(() => {
    intlayerStore.reset();
  });

  it('preserves a callable Markdown root and its metadata across locale changes', async () => {
    const createMarkdown = (text: string) =>
      Object.assign(() => text, { value: text, metadata: { readingTime: 1 } });
    const english = createMarkdown('Guide');
    const french = createMarkdown('Guide pratique');
    const loaders = {
      en: async () => ({ key: 'guide', content: english }),
      fr: async () => ({ key: 'guide', content: french }),
    };
    const content = useDictionaryDynamic(loaders, 'guide');
    const unsubscribe = content.subscribe(() => {});

    await flushPromises();
    const initial = get(content);
    expect(initial).toHaveProperty('metadata.readingTime', 1);
    expect(initial).toHaveProperty('value', 'Guide');
    expect(initial).toBeFunction();
    expect(initial.error).toBeNull();

    intlayerStore.setLocale('fr');
    const pending = get(content);
    expect(pending.isLoading).toBe(true);
    expect(pending).toHaveProperty('value', 'Guide');
    expect(initial.isLoading).toBe(false);
    expect(english).not.toHaveProperty('isLoading');

    await flushPromises();
    const translated = get(content);
    expect(translated.isLoading).toBe(false);
    expect(translated).toHaveProperty('value', 'Guide pratique');
    expect(translated).toBeFunction();
    unsubscribe();
  });

  it('keeps the resolved content, flagged as loading, while the next locale loads', async () => {
    const { loaders, resolve } = createDeferredLoaders();
    const content = useDictionaryDynamic(loaders as never, 'message' as never);
    const unsubscribe = content.subscribe(() => {});

    expect(get(content).isLoading).toBe(true);

    resolve('en', 'Hello');
    await flushPromises();

    expect(get(content)).toMatchObject({ title: 'Hello', isLoading: false });

    intlayerStore.setLocale('fr');

    expect(get(content)).toMatchObject({ title: 'Hello', isLoading: true });

    resolve('fr', 'Bonjour');
    await flushPromises();

    expect(get(content)).toMatchObject({ title: 'Bonjour', isLoading: false });

    unsubscribe();
  });
});
