// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import { ref } from 'vue';
import { createI18n as createUpstreamI18n } from 'vue-i18n';

/**
 * End to end: the `locales/{locale}.json` of vue-i18n, read by its content rule, then
 * rendered by the adapter as vue-i18n renders the same files.
 */

const registry = vi.hoisted(() => ({
  dictionaries: {} as Record<string, unknown>,
}));

vi.mock('@intlayer/config/built', () => {
  const configuration = {
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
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
  useLocale: () => ({ locale: activeLocale, setLocale: vi.fn() }),
  createIntlayerClient: () => ({ locale: activeLocale, setLocale: vi.fn() }),
  installIntlayer: vi.fn(),
  INTLAYER_SYMBOL: Symbol.for('intlayer-test'),
}));

const { createI18n } = await import('./createI18n');

const MESSAGES = {
  en: {
    home: {
      title: 'Hello {name}',
      ranking: 'You are {0} of {1}',
      email: "me{'@'}intlayer.org",
      nested: { label: 'Nested' },
    },
    cart: {
      car: 'car | cars',
      apples: 'no apples | one apple | {count} apples',
    },
  },
  fr: {
    home: {
      title: 'Bonjour {name}',
      ranking: 'Vous êtes {0} sur {1}',
      email: "moi{'@'}intlayer.org",
      nested: { label: 'Imbriqué' },
    },
    cart: {
      car: 'voiture | voitures',
      apples: 'aucune pomme | une pomme | {count} pommes',
    },
  },
};

const CASES: [key: string, ...parameters: unknown[]][] = [
  ['home.title', { name: 'Ada' }],
  ['home.ranking', [1, 3]],
  ['home.email'],
  ['home.nested.label'],
  ['cart.car', 1],
  ['cart.car', 2],
  ['cart.apples', 0],
  ['cart.apples', 1],
  ['cart.apples', 10],
];

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: {
      'locales/en.json': MESSAGES.en,
      'locales/fr.json': MESSAGES.fr,
    },
    rule: { format: 'vue-i18n', content: '/locales/{{locale}}.json' },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });
});

describe('vue-i18n message files', () => {
  it('builds one dictionary per first key', () => {
    expect(Object.keys(registry.dictionaries).sort()).toEqual(['cart', 'home']);
  });

  describe.each(['en', 'fr'] as const)('in %s', (locale) => {
    it.each(CASES)('renders %s with %j like vue-i18n', (key, ...parameters) => {
      activeLocale.value = locale;
      const translate = (i18n: unknown) =>
        (i18n as { global: { t: (...args: unknown[]) => string } }).global.t(
          key,
          ...parameters
        );

      expect(translate(createI18n({ locale }))).toBe(
        translate(
          createUpstreamI18n({ legacy: false, locale, messages: MESSAGES })
        )
      );
    });
  });
});
