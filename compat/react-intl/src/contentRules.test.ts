// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import { createIntl } from 'react-intl';

/**
 * End to end: the flat `src/i18n/{locale}.json` of react-intl, read by its content
 * rule, then rendered by the adapter as react-intl renders the same files.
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

const { createIntlObject } = await import('./createIntlObject');

const MESSAGES = {
  en: {
    'home.title': 'Hello {name}',
    'home.hero.cta': 'Start now',
    'cart.items': '{count, plural, =0 {No item} one {# item} other {# items}}',
    'cart.owner': '{gender, select, male {His cart} other {Their cart}}',
    'cart.status': '{status, select, paid {Paid by {name}} other {Pending}}',
    'cart.hint': "Press '{Enter}', it's free",
  },
  fr: {
    'home.title': 'Bonjour {name}',
    'home.hero.cta': 'Commencer',
    'cart.items':
      '{count, plural, =0 {Aucun article} one {# article} other {# articles}}',
    'cart.owner': '{gender, select, male {Son panier} other {Leur panier}}',
    'cart.status':
      '{status, select, paid {Payé par {name}} other {En attente}}',
    'cart.hint': "Appuyez sur '{Entrée}', c'est gratuit",
  },
};

type Values = Record<string, string | number>;

const CASES: [id: keyof (typeof MESSAGES)['en'], values: Values][] = [
  ['home.title', { name: 'Ada' }],
  ['home.hero.cta', {}],
  ['cart.items', { count: 0 }],
  ['cart.items', { count: 1 }],
  ['cart.items', { count: 12 }],
  ['cart.owner', { gender: 'male' }],
  ['cart.owner', { gender: 'unknown' }],
  ['cart.status', { status: 'paid', name: 'Ada' }],
  ['cart.status', { status: 'draft' }],
  ['cart.hint', {}],
];

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: {
      'src/i18n/en.json': MESSAGES.en,
      'src/i18n/fr.json': MESSAGES.fr,
    },
    rule: { format: 'react-intl' },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });
});

describe('react-intl message files', () => {
  it('builds one dictionary per id prefix', () => {
    expect(Object.keys(registry.dictionaries).sort()).toEqual(['cart', 'home']);
  });

  describe.each(['en', 'fr'] as const)('in %s', (locale) => {
    it.each(CASES)('renders %s with %j like react-intl', (id, values) => {
      const upstream = createIntl({ locale, messages: MESSAGES[locale] });

      expect(createIntlObject(locale).formatMessage({ id }, values)).toBe(
        upstream.formatMessage({ id }, values)
      );
    });
  });
});
