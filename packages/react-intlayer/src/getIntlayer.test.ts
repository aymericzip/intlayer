import { afterEach, describe, expect, it, vi } from 'bun:test';
import { registerAsyncAmbientLocaleResolver } from '@intlayer/core/interpreter';

vi.hoisted(() => {
  process.env.INTLAYER_NODE_TYPE_MARKDOWN = 'false';
  process.env.INTLAYER_NODE_TYPE_HTML = 'false';
});

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  log: { mode: 'disabled' },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  // No persisted locale: the browser storage step of the resolver finds none.
  routing: { storage: { cookies: [], localStorage: [], sessionStorage: [] } },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('./editor', () => ({
  ContentSelector: ({ children }: any) => children,
}));

vi.mock('./editor/useEditedContentRenderer', () => ({
  EditedContentRenderer: ({ children }: any) => children,
}));

const greetingDictionary = vi.hoisted(() => ({
  key: 'greeting',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'Hello', fr: 'Bonjour' },
    },
  },
}));

vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => ({ greeting: greetingDictionary }),
}));

// Imported after mocks so that plugin modules pick up the mocked config.
import { getDictionaryAsync } from './getDictionaryAsync';
import { getIntlayer } from './getIntlayer';
import { readIntlayer } from './readIntlayer';

describe('getIntlayer (react-intlayer)', () => {
  let unregisterResolver: (() => void) | undefined;

  afterEach(() => {
    unregisterResolver?.();
    unregisterResolver = undefined;
  });

  it('reads React content synchronously', () => {
    const content = getIntlayer('greeting' as never, 'fr' as never) as any;

    expect(content.title.value).toBe('Bonjour');
  });

  it('awaits to plain React content', async () => {
    const content = (await getIntlayer(
      'greeting' as never,
      'fr' as never
    )) as any;

    expect(content.title.value).toBe('Bonjour');
    expect('then' in content).toBe(false);
  });

  it('transforms an awaited read with the plugins of the resolved locale', async () => {
    unregisterResolver = registerAsyncAmbientLocaleResolver(async () => 'fr');

    const syncContent = getIntlayer('greeting' as never) as any;
    const awaitedContent = (await getIntlayer('greeting' as never)) as any;

    expect(syncContent.title.value).toBe('Hello');
    expect(awaitedContent.title.value).toBe('Bonjour');
  });

  it('keeps hook reads plain, never awaitable', () => {
    const content = readIntlayer('greeting' as never, 'fr' as never) as any;

    expect(content.title.value).toBe('Bonjour');
    expect(typeof content.then).toBe('undefined');
  });
});

describe('getDictionaryAsync (react-intlayer)', () => {
  it('loads the chunk of the requested locale with React plugins', async () => {
    const loadEnglish = vi.fn(async () => ({
      key: 'greeting',
      content: { title: 'Hello' },
    }));
    const loadFrench = vi.fn(async () => ({
      key: 'greeting',
      content: { title: 'Bonjour' },
    }));

    const content = (await getDictionaryAsync(
      { en: loadEnglish, fr: loadFrench } as never,
      'greeting',
      'fr'
    )) as any;

    expect(content.title.value).toBe('Bonjour');
    expect(loadFrench).toHaveBeenCalledTimes(1);
    expect(loadEnglish).not.toHaveBeenCalled();
  });

  it('reads a bundled dictionary passed in static mode', async () => {
    const content = (await getDictionaryAsync(
      greetingDictionary as never,
      'greeting',
      'fr'
    )) as any;

    expect(content.title.value).toBe('Bonjour');
  });
});
