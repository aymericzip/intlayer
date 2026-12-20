// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import { createTranslator } from 'use-intl/core';

/**
 * End to end: the `messages/{locale}.json` of next-intl, read by the
 * `next-intl` content rule, then rendered by the adapter as use-intl renders
 * the same files.
 */

const registry = vi.hoisted(() => ({
  dictionaries: {} as Record<string, unknown>,
}));

vi.mock('@intlayer/config/built', () => {
  const configuration = {
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    log: { mode: 'disabled' },
  };

  return { ...configuration, default: configuration };
});

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => registry.dictionaries,
}));

const { createNamespaceTranslator } =
  await import('./shared/namespaceTranslator');

const MESSAGES = {
  en: {
    hero: {
      title: 'Hello {name}',
      items: '{count, plural, =0 {No item} one {# item} other {# items}}',
      gender: '{gender, select, male {He} female {She} other {They}}',
      status: '{status, select, draft {Draft by {name}} other {Live}}',
      apostrophe: "It's {name}'s turn",
      escaped: "Press '{Enter}' to continue",
      nested: { label: 'Nested label' },
    },
  },
  fr: {
    hero: {
      title: 'Bonjour {name}',
      items:
        '{count, plural, =0 {Aucun élément} one {# élément} other {# éléments}}',
      gender: '{gender, select, male {Il} female {Elle} other {Iel}}',
      status: '{status, select, draft {Brouillon de {name}} other {En ligne}}',
      apostrophe: "C'est au tour de {name}",
      escaped: "Appuyez sur '{Entrée}'",
      nested: { label: 'Libellé imbriqué' },
    },
  },
};

const CASES: [key: string, values?: Record<string, string | number>][] = [
  ['title', { name: 'Ada' }],
  ['items', { count: 0 }],
  ['items', { count: 1 }],
  ['items', { count: 5 }],
  ['gender', { gender: 'female' }],
  ['gender', { gender: 'unknown' }],
  ['status', { status: 'draft', name: 'Ada' }],
  ['status', { status: 'live' }],
  ['apostrophe', { name: 'Ada' }],
  ['escaped', undefined],
  ['nested.label', undefined],
];

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: {
      'messages/en.json': MESSAGES.en,
      'messages/fr.json': MESSAGES.fr,
    },
    rule: { format: 'next-intl' },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });
});

describe('next-intl message files', () => {
  it('builds one dictionary per namespace', () => {
    expect(Object.keys(registry.dictionaries)).toEqual(['hero']);
  });

  for (const locale of ['en', 'fr'] as const) {
    it.each(CASES)(`renders %s like use-intl in ${locale}`, (key, values) => {
      const upstream = createTranslator({
        locale,
        messages: MESSAGES[locale],
        namespace: 'hero',
      });
      const compat = createNamespaceTranslator(locale, 'hero');

      expect(compat(key, values)).toBe(upstream(key as never, values as never));
    });
  }
});
