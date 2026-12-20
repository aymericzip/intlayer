// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import i18next from 'i18next';

/**
 * End to end: the `src/locales/{locale}/{namespace}.json` of i18next, read by its
 * content rule, then rendered by `t` as i18next renders the same files.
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

const { createTranslationApi } = await import('./createTranslationApi');

const RESOURCES = {
  en: {
    translation: { title: 'Welcome {{name}}', plain: 'Use {braces} freely' },
    cart: {
      item_one: '{{count}} item',
      item_other: '{{count}} items',
      friend: 'A friend',
      friend_male: 'A boyfriend',
      nested: { label: 'Nested', link: 'See $t(cart:nested.label)' },
      list: ['First', 'Second'],
    },
  },
  fr: {
    translation: {
      title: 'Bienvenue {{name}}',
      plain: 'Les {accolades} sont libres',
    },
    cart: {
      item_one: '{{count}} article',
      item_other: '{{count}} articles',
      friend: 'Un proche',
      friend_male: 'Un ami',
      nested: { label: 'Imbriqué', link: 'Voir $t(cart:nested.label)' },
      list: ['Premier', 'Second'],
    },
  },
};

const CASES: [key: string, options: Record<string, unknown>][] = [
  ['title', { name: 'Ada' }],
  ['plain', {}],
  ['cart:item', { count: 1 }],
  ['cart:item', { count: 5 }],
  ['cart:friend', {}],
  ['cart:friend', { context: 'male' }],
  ['cart:nested.label', {}],
  ['cart:nested.link', {}],
  ['cart:list', { returnObjects: true }],
  ['cart:missing', {}],
  ['cart:deep.missing', {}],
  ['Note: read this', {}],
  ['cart:missing', { defaultValue: 'Default {{name}}', name: 'Ada' }],
];

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: Object.fromEntries(
      Object.entries(RESOURCES).flatMap(([locale, namespaces]) =>
        Object.entries(namespaces).map(([namespace, messages]) => [
          `src/locales/${locale}/${namespace}.json`,
          messages,
        ])
      )
    ),
    rule: { format: 'i18next' },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });
});

describe('i18next message files', () => {
  it('builds one dictionary per namespace', () => {
    expect(Object.keys(registry.dictionaries).sort()).toEqual([
      'cart',
      'translation',
    ]);
  });

  describe.each(['en', 'fr'] as const)('in %s', (locale) => {
    it.each(CASES)('renders %s with %j like i18next', async (key, options) => {
      const upstream = i18next.createInstance();
      await upstream.init({ lng: locale, resources: RESOURCES });
      const { translate } = createTranslationApi({
        locale,
        namespace: 'translation',
        setLocale: () => {},
      } as never);

      expect(translate(key, options as never)).toEqual(
        upstream.t(key, options as never)
      );
    });
  });
});
