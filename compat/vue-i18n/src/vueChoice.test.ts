// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import type { Dictionary } from '@intlayer/types/dictionary';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import { ref } from 'vue';
import { createI18n as createUpstreamI18n } from 'vue-i18n';

/**
 * Pipe messages of a `format: 'vue-i18n'` dictionary pick their form by
 * position, with vue-i18n's default rule or the `pluralRules` option, through
 * the registry (`useI18n`) and the build-optimized `useDictionary`.
 */

const registry = vi.hoisted(() => ({
  dictionaries: {} as Record<string, unknown>,
}));

vi.mock('@intlayer/config/built', () => {
  const configuration = {
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'ru'] },
    log: { mode: 'disabled' },
    system: {},
  };

  return { ...configuration, default: configuration };
});

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => registry.dictionaries,
}));

const activeLocale = ref('en');

vi.mock('vue-intlayer', () => ({
  useLocale: () => ({
    locale: activeLocale,
    setLocale: vi.fn(),
    availableLocales: ['en', 'ru'],
  }),
  createIntlayerClient: () => ({ locale: activeLocale, setLocale: vi.fn() }),
  installIntlayer: vi.fn(),
  INTLAYER_SYMBOL: Symbol.for('intlayer-test'),
}));

const { createI18n } = await import('./createI18n');
const { useDictionary } = await import('./useDictionary');
const { useDictionaryDynamic } = await import('./useDictionaryDynamic');

const MESSAGES = {
  en: {
    cart: {
      clicks: 'No clicks | {count} click | {count} clicks',
      ranks: 'none | first | second | third | {count}th',
      greeting: 'Hello {name}',
    },
  },
  ru: {
    cart: {
      clicks:
        'Нет кликов | {count} клик | {count} клика | {count} кликов | {count} клика',
      ranks: 'ноль | один | два | три | {count}',
      greeting: 'Привет, {name}',
    },
  },
};

/** Russian rule: zero, then the CLDR one, few, many and other forms. */
const RUSSIAN_CATEGORIES = ['zero', 'one', 'few', 'many', 'other'];
const pluralRules = {
  ru: (choice: number): number =>
    choice === 0
      ? 0
      : RUSSIAN_CATEGORIES.indexOf(new Intl.PluralRules('ru').select(choice)),
};

const COUNTS = [0, 1, 2, 3, 5, 11, 21, 22, 25];

type Translate = (key: string, ...args: unknown[]) => string;

const upstreamTranslate = (locale: string, options: object = {}): Translate =>
  (
    createUpstreamI18n({
      legacy: false,
      locale,
      messages: MESSAGES,
      ...options,
    } as never).global as unknown as { t: Translate }
  ).t;

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: {
      'locales/en.json': MESSAGES.en,
      'locales/ru.json': MESSAGES.ru,
    },
    rule: { format: 'vue-i18n', content: '/locales/{{locale}}.json' },
    locales: ['en', 'ru'],
    loadCatalogDictionaries,
  });
});

describe('vue-i18n pipe messages from a dictionary', () => {
  it.each(COUNTS)('honors pluralRules for %d in useI18n', (count) => {
    activeLocale.value = 'ru';
    const { t } = createI18n({ locale: 'ru', pluralRules } as never)
      .global as unknown as { t: Translate };

    expect(t('cart.clicks', count)).toBe(
      upstreamTranslate('ru', { pluralRules })('cart.clicks', count)
    );
  });

  it.each(COUNTS)('honors pluralRules for %d in useDictionary', (count) => {
    activeLocale.value = 'ru';
    const { t } = useDictionary(registry.dictionaries.cart as Dictionary, {
      pluralRules,
    }) as unknown as { t: Translate };

    expect(t('clicks', count)).toBe(
      upstreamTranslate('ru', { pluralRules })('cart.clicks', count)
    );
  });

  it.each(['en', 'ru'])('interpolates in useDictionary in %s', (locale) => {
    activeLocale.value = locale;
    const { t } = useDictionary(
      registry.dictionaries.cart as Dictionary
    ) as unknown as { t: Translate };

    expect(t('greeting', { name: 'Ada' })).toBe(
      upstreamTranslate(locale)('cart.greeting', { name: 'Ada' })
    );
  });

  it.each(COUNTS)(
    'caps a 5-form message at the third form for %d by default',
    (count) => {
      activeLocale.value = 'en';
      const { t } = useDictionary(
        registry.dictionaries.cart as Dictionary
      ) as unknown as { t: Translate };

      expect(t('ranks', count)).toBe(
        upstreamTranslate('en')('cart.ranks', count)
      );
    }
  );
});

/** Waits for the loaders and the locale watcher to settle. */
const flushLoads = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

/** Per-locale loaders, as the build passes them in dynamic import mode. */
const createLoaders = () => {
  const cart = registry.dictionaries.cart as Dictionary;

  // A new map per call, so each test starts with an empty content cache
  return {
    en: () => Promise.resolve(cart),
    ru: () => Promise.resolve(cart),
  } as never;
};

describe('vue-i18n pipe messages loaded dynamically', () => {
  it('renders nothing while loading, then strings', async () => {
    activeLocale.value = 'en';
    const { t, te } = useDictionaryDynamic(createLoaders(), 'cart' as never, {
      pluralRules,
    }) as unknown as { t: Translate; te: (key: string) => boolean };

    expect(t('greeting', { name: 'Ada' })).toBe('');
    expect(te('greeting')).toBe(false);

    await flushLoads();

    expect(t('greeting', { name: 'Ada' })).toBe(
      upstreamTranslate('en')('cart.greeting', { name: 'Ada' })
    );
    expect(typeof t('clicks', 2)).toBe('string');
  });

  it('honors pluralRules once loaded', async () => {
    activeLocale.value = 'ru';
    const { t } = useDictionaryDynamic(createLoaders(), 'cart' as never, {
      pluralRules,
    }) as unknown as { t: Translate };

    await flushLoads();

    for (const count of COUNTS) {
      expect(t('clicks', count)).toBe(
        upstreamTranslate('ru', { pluralRules })('cart.clicks', count)
      );
    }
  });

  it('follows a locale switch', async () => {
    activeLocale.value = 'ru';
    const { t } = useDictionaryDynamic(createLoaders(), 'cart' as never, {
      pluralRules,
    }) as unknown as { t: Translate };

    await flushLoads();
    activeLocale.value = 'en';
    await flushLoads();

    expect(t('clicks', 2)).toBe(upstreamTranslate('en')('cart.clicks', 2));
  });
});
