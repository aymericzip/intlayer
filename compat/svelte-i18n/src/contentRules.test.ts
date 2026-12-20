// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import * as upstream from 'svelte-i18n';
import { get, writable } from 'svelte/store';

/**
 * End to end: the `src/locales/{locale}.json` of svelte-i18n, read by an ICU content
 * rule, then rendered by the adapter as svelte-i18n renders the same files.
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

vi.mock('svelte-intlayer', () => {
  const store = writable({ locale: 'en' });

  return {
    intlayerStore: {
      subscribe: store.subscribe,
      setLocale: (locale: string) => store.set({ locale }),
    },
  };
});

const compat = await import('./index');

const MESSAGES = {
  en: {
    home: {
      title: 'Welcome {name}',
      nav: { about: 'About' },
      items: '{count, plural, =0 {No item} one {# item} other {# items}}',
      status: '{status, select, paid {Paid by {name}} other {Pending}}',
      owner: '{gender, select, male {His} female {Hers} other {Theirs}}',
    },
  },
  fr: {
    home: {
      title: 'Bienvenue {name}',
      nav: { about: 'À propos' },
      items: '{count, plural, =0 {Aucun} one {# article} other {# articles}}',
      status: '{status, select, paid {Payé par {name}} other {En attente}}',
      owner:
        '{gender, select, male {Le sien} female {La sienne} other {Le leur}}',
    },
  },
};

const CASES: [id: string, values: Record<string, string | number>][] = [
  ['home.title', { name: 'Ada' }],
  ['home.nav.about', {}],
  ['home.items', { count: 0 }],
  ['home.items', { count: 1 }],
  ['home.items', { count: 7 }],
  ['home.status', { status: 'paid', name: 'Ada' }],
  ['home.status', { status: 'draft' }],
  ['home.owner', { gender: 'female' }],
];

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: {
      'src/locales/en.json': MESSAGES.en,
      'src/locales/fr.json': MESSAGES.fr,
    },
    rule: { format: 'icu', content: '/src/locales/{{locale}}.json' },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });

  upstream.addMessages('en', MESSAGES.en);
  upstream.addMessages('fr', MESSAGES.fr);
});

describe('svelte-i18n message files', () => {
  describe.each(['en', 'fr'] as const)('in %s', (locale) => {
    it.each(CASES)(
      'renders %s with %j like svelte-i18n',
      async (id, values) => {
        const options = { fallbackLocale: 'en', initialLocale: locale };
        await upstream.init(options);
        await compat.init(options);

        expect(get(compat._)(id, { values })).toBe(
          get(upstream._)(id, { values })
        );
      }
    );
  });
});
