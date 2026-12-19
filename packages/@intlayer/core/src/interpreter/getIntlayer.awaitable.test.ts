import { afterEach, describe, expect, it, vi } from 'bun:test';
import { getIntlayer } from './getIntlayer';
import { getIntlayerAsync } from './getIntlayerAsync';
import { registerAsyncAmbientLocaleResolver } from './resolveInterpreterLocale';

vi.mock('@intlayer/config/built', () => {
  const config = {
    log: { mode: 'disabled' },
    internationalization: {
      defaultLocale: 'en',
      locales: ['en', 'fr'],
      requiredLocales: ['en'],
    },
  };
  return { ...config, default: config };
});

vi.mock('@intlayer/dictionaries-entry', () => {
  const dictionaries = {
    greeting: {
      key: 'greeting',
      content: {
        title: {
          nodeType: 'translation',
          translation: { en: 'Hello', fr: 'Bonjour' },
        },
      },
    },
  };
  return { getDictionaries: () => dictionaries };
});

/**
 * `getIntlayer` serves both reads: its result is the content, and awaiting it
 * resolves the locale again through the asynchronous resolvers.
 */
describe('getIntlayer — awaitable result', () => {
  let unregisterResolver: (() => void) | undefined;

  afterEach(() => {
    unregisterResolver?.();
    unregisterResolver = undefined;
  });

  it('reads the content synchronously', () => {
    expect(getIntlayer('greeting' as never, 'fr' as never).title).toBe(
      'Bonjour'
    );
  });

  it('resolves to plain content when awaited', async () => {
    const content = await getIntlayer('greeting' as never, 'fr' as never);

    expect(content).toEqual({ title: 'Bonjour' });
    expect('then' in content).toBe(false);
  });

  it('returns the same object for the same read', () => {
    expect(getIntlayer('greeting' as never, 'fr' as never)).toBe(
      getIntlayer('greeting' as never, 'fr' as never)
    );
  });

  it('consults the asynchronous resolvers only when awaited', async () => {
    unregisterResolver = registerAsyncAmbientLocaleResolver(async () => 'fr');

    expect(getIntlayer('greeting' as never).title).toBe('Hello');
    expect((await getIntlayer('greeting' as never)).title).toBe('Bonjour');
  });

  it('keeps an explicit locale over the asynchronous resolvers', async () => {
    unregisterResolver = registerAsyncAmbientLocaleResolver(async () => 'fr');

    expect((await getIntlayer('greeting' as never, 'en' as never)).title).toBe(
      'Hello'
    );
  });

  it('propagates a resolver error to the await', async () => {
    unregisterResolver = registerAsyncAmbientLocaleResolver(async () => {
      throw new Error('dynamic usage');
    });

    await expect(getIntlayer('greeting' as never)).rejects.toThrow(
      'dynamic usage'
    );
  });

  it('keeps the deprecated getIntlayerAsync working', async () => {
    unregisterResolver = registerAsyncAmbientLocaleResolver(async () => 'fr');

    expect((await getIntlayerAsync('greeting' as never)).title).toBe('Bonjour');
  });
});
