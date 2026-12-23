// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import i18next, { type i18n as I18n, type InitOptions } from 'i18next';

/**
 * Runs the same calls on i18next and on the adapter, over the same message
 * files, and compares their results.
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

const { createInstance, getDictionary, getDictionaryDynamic } =
  await import('./index');

const RESOURCES = {
  en: {
    translation: {
      title: 'Welcome {{name}}',
      item_one: '{{count}} item',
      item_other: '{{count}} items',
      onlyOther_other: '{{count}} others',
      group: { title: 'Hi {{name}}', list: ['For {{name}}', 'End'], size: 3 },
      list: ['First {{name}}', 'Second'],
      cards: [{ title: 'Card of {{name}}' }],
      nested: { key: 'Nested' },
      nesting: 'See $t(title, {"name": "Bob"})',
      nestingCount: 'You have $t(item, {"count": {{total}} })',
      nestingValue: 'See $t(nested.key) for {{name}}',
      onlyEnglish: 'Only in English',
    },
    other: { label: 'Other' },
  },
  fr: {
    translation: {
      title: 'Bienvenue {{name}}',
      item_one: '{{count}} article',
      item_other: '{{count}} articles',
    },
    other: { label: 'Autre' },
  },
};

type Translate = (key: unknown, ...args: unknown[]) => unknown;

/** Untyped view of an instance: the calls below use every signature. */
type Instance = Omit<I18n, 't' | 'getFixedT' | 'exists'> & {
  t: Translate;
  exists: (key: unknown, options?: object) => boolean;
  getFixedT: (
    language: string | null,
    namespace?: string,
    keyPrefix?: string
  ) => Translate;
};

type Case = [
  label: string,
  run: (instance: Instance) => unknown,
  options?: InitOptions,
];

/** Default values per plural form, for a count. */
const getPluralDefaults = (count: number) => ({
  count,
  defaultValue_zero: 'None',
  defaultValue_one: 'One',
  defaultValue_other: '{{count}} of them',
});

const CASES: Case[] = [
  // Default values
  ['a string default', ({ t }) => t('no', 'Hi {{name}}', { name: 'Ada' })],
  ['a singular default', ({ t }) => t('no', getPluralDefaults(1))],
  ['a plural default', ({ t }) => t('no', getPluralDefaults(3))],
  ['a zero default', ({ t }) => t('no', getPluralDefaults(0))],
  // Missing keys
  ['a sentence as key', ({ t }) => t('Hello {{name}}', { name: 'Ada' })],
  ['an undefined key', ({ t }) => t(undefined)],
  ['an empty key', ({ t }) => t('')],
  [
    'parseMissingKeyHandler',
    ({ t }) => [t('no'), t('no', 'Default')],
    {
      parseMissingKeyHandler: (key, defaultValue) =>
        `${key}: ${defaultValue ?? 'missing'}`,
    },
  ],
  ['cimode', ({ t }) => [t('title'), t('other:label')], { lng: 'cimode' }],
  // Groups and lists
  ['a group', ({ t }) => t('group')],
  ['a group with a default', ({ t }) => t('group', 'Default')],
  ['a list', ({ t }) => t('list', { name: 'Ada' })],
  [
    'a group with returnObjects',
    ({ t }) => t('group', { returnObjects: true, name: 'Ada' }),
  ],
  [
    'a list of groups with returnObjects',
    ({ t }) => t('cards', { returnObjects: true, name: 'Ada' }),
  ],
  [
    'returnObjects of init()',
    ({ t }) => t('list', { name: 'Ada' }),
    { returnObjects: true },
  ],
  ['joinArrays', ({ t }) => t('list', { joinArrays: ', ', name: 'Ada' })],
  // Interpolation
  [
    'defaultVariables',
    ({ t }) => [t('title'), t('title', { name: 'Ada' })],
    { interpolation: { defaultVariables: { name: 'Bob' } } },
  ],
  // Plurals
  ['a missing plural form', ({ t }) => t('onlyOther', { count: 1 })],
  // Nesting
  ['nesting options', ({ t }) => t('nesting')],
  ['nesting with a count', ({ t }) => t('nestingCount', { total: 2 })],
  // Languages and namespaces
  ['the fallback language', ({ t }) => t('onlyEnglish'), { lng: 'fr' }],
  [
    'exists()',
    ({ exists }) => ['title', 'group', 'no'].map((key) => exists(key)),
  ],
  ['hasLoadedNamespace()', (i18n) => i18n.hasLoadedNamespace('other')],
  // Fixed translators
  [
    'getFixedT() without language, after changeLanguage()',
    async (i18n) => {
      const t = i18n.getFixedT(null, 'translation');
      const before = t('title', { name: 'Ada' });
      await i18n.changeLanguage('fr');
      return [before, t('title', { name: 'Ada' })];
    },
  ],
  [
    'getFixedT() with a list of keys',
    (i18n) => i18n.getFixedT('en')(['no', 'title'], { name: 'Ada' }),
  ],
  [
    'getFixedT() with a string default',
    (i18n) => i18n.getFixedT('en')('no', 'Hi {{name}}', { name: 'Ada' }),
  ],
  [
    'getFixedT() with a key prefix',
    (i18n) => {
      const t = i18n.getFixedT('en', 'translation', 'nested');
      return [t('key'), t('no'), t(['no', 'key'])];
    },
  ],
  [
    'the properties of getFixedT()',
    (i18n) => ({ ...i18n.getFixedT('en', 'other', 'prefix') }),
  ],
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

describe('i18next behaviour parity', () => {
  it.each(CASES)('gives the result of i18next for %s', async (...testCase) => {
    const [, run, options] = testCase;
    const settings: InitOptions = { lng: 'en', fallbackLng: 'en', ...options };

    const upstream = i18next.createInstance();
    await upstream.init({ ...settings, resources: RESOURCES });
    const compat = createInstance(settings);
    await compat.init();

    expect(await run(compat as unknown as Instance)).toEqual(
      await run(upstream as unknown as Instance)
    );
  });

  // i18next then leaves every nesting of the message as text
  it('never nests a key held by a value', () => {
    const { t } = createInstance({ lng: 'en' }) as unknown as Instance;

    expect(t('nestingValue', { name: '$t(title)' })).toBe(
      'See Nested for $t(title)'
    );
  });

  it('translates with a dictionary as getFixedT() does', async () => {
    const dictionary = registry.dictionaries.translation as never;
    const staticTranslate = getDictionary(dictionary, 'en', 'nested');
    const dynamicTranslate = await getDictionaryDynamic(
      { en: async () => dictionary } as never,
      'translation' as never,
      'en',
      'nested'
    );

    for (const translate of [
      staticTranslate,
      dynamicTranslate,
    ] as unknown as Translate[]) {
      expect(translate('key')).toBe('Nested');
      expect(translate(['no', 'key'])).toBe('Nested');
      expect(translate('no')).toBe('nested.no');
      expect(translate('no', 'Default')).toBe('Default');
      expect(translate('no', { defaultValue: 'Default' })).toBe('Default');
    }
  });
});
