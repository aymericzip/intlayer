// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { createRequire } from 'node:module';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import { setupI18n as setupUpstreamI18n } from '@lingui/core';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';

/**
 * End to end: the `src/locales/{locale}/messages.po` of Lingui, read by its content
 * rule, then rendered by the adapter as Lingui renders the same messages.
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

const { setupI18n } = await import('./core');

const MESSAGES = {
  en: {
    'home.title': 'Hello {name}',
    'cart.items': '{count, plural, one {# item} other {# items}}',
    'cart.status': '{status, select, paid {Paid by {name}} other {Pending}}',
    'cart.owner': '{gender, select, male {His} female {Hers} other {Theirs}}',
    Save: 'Save',
  },
  fr: {
    'home.title': 'Bonjour {name}',
    'cart.items': '{count, plural, one {# article} other {# articles}}',
    'cart.status':
      '{status, select, paid {Payé par {name}} other {En attente}}',
    'cart.owner':
      '{gender, select, male {Le sien} female {La sienne} other {Le leur}}',
    Save: 'Enregistrer',
  },
};

const CASES: [id: string, values: Record<string, string | number>][] = [
  ['home.title', { name: 'Ada' }],
  ['cart.items', { count: 1 }],
  ['cart.items', { count: 5 }],
  ['cart.status', { status: 'paid', name: 'Ada' }],
  ['cart.status', { status: 'draft' }],
  ['cart.owner', { gender: 'female' }],
  ['cart.owner', { gender: 'other' }],
  ['Save', {}],
];

const toPO = (messages: Record<string, string>, locale: string) =>
  [
    `msgid ""\nmsgstr ""\n"Language: ${locale}\\n"\n`,
    ...Object.entries(messages).map(
      ([id, message]) => `msgid "${id}"\nmsgstr "${message}"\n`
    ),
  ].join('\n');

/** Compiles the messages as `lingui compile` does. */
const getUpstreamCompiler = async () => {
  const linguiPath = createRequire(import.meta.url).resolve('@lingui/core');
  const { compileMessage } = createRequire(linguiPath)(
    '@lingui/message-utils/compileMessage'
  );

  return compileMessage;
};

describe.each([
  ['a whole catalog', false, ['messages']],
  ['ids split by prefix', 'key-prefix', ['Save', 'cart', 'home']],
] as const)('Lingui catalogs, %s', (_name, splitKeys, expectedKeys) => {
  beforeAll(async () => {
    registry.dictionaries = await buildMessageFileDictionaries({
      files: {
        'src/locales/en/messages.po': toPO(MESSAGES.en, 'en'),
        'src/locales/fr/messages.po': toPO(MESSAGES.fr, 'fr'),
      },
      rule: { format: 'lingui', splitKeys },
      locales: ['en', 'fr'],
      loadCatalogDictionaries,
    });
  });

  it('builds the expected dictionaries', () => {
    expect(Object.keys(registry.dictionaries).sort()).toEqual(expectedKeys);
  });

  describe.each(['en', 'fr'] as const)('in %s', (locale) => {
    it.each(CASES)('renders %s with %j like Lingui', async (id, values) => {
      const upstream = setupUpstreamI18n();
      upstream.setMessagesCompiler(await getUpstreamCompiler());
      upstream.loadAndActivate({ locale, messages: MESSAGES[locale] });
      const compat = setupI18n({ locale });

      expect(compat._(id, values)).toBe(upstream._(id, values));
    });
  });
});
