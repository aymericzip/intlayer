import { describe, expect, it, vi } from 'bun:test';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
  internationalization: mockConfig.internationalization,
}));

/**
 * Single-file JSON layout (source pattern without a `{{key}}` segment, e.g.
 * `./src/i18n/{{locale}}.json`): intlayer loads the whole file as the root
 * `index` dictionary. i18next's default namespace is `translation`, so the
 * resolver must fall back to `index` for the whole-file convention to work.
 */
const registry = vi.hoisted(
  () =>
    ({
      index: {
        login: {
          heroSubtitle: 'Intelligent data exploration',
          signIn: 'Sign In',
        },
      },
      about: { title: 'About us' },
    }) as Record<string, unknown>
);

// Mirrors the app runtime: a single-file JSON source is registered as the root
// `index` dictionary; there is no `translation` dictionary.
vi.mock('@intlayer/entry', () => ({
  getDictionaries: vi.fn(() => registry),
}));

// `getIntlayer` never throws for a missing key — it returns a stringifying
// fallback proxy — so the mock mirrors that instead of throwing.
vi.mock('@intlayer/core/interpreter', () => ({
  getIntlayer: vi.fn((ns: string, _lang: string) => registry[ns]),
}));

import { i18nextToIntlayerFormatter } from '@intlayer/core/messageFormat';
import {
  getInterpolationValues,
  resolveTranslation,
} from './resolveTranslation';

describe('resolveTranslation single-file (`index`) fallback', () => {
  it('resolves a default-namespace dot-path against the `index` dictionary', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'translation',
        key: 'login.heroSubtitle',
      })
    ).toBe('Intelligent data exploration');
  });

  it('does not fall back for an explicit `ns:` prefix that is missing', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'translation',
        key: 'missing:login.heroSubtitle',
      })
    ).toBeUndefined();
  });

  it('does not fall back for a missing `ns` option', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'translation',
        key: 'login.heroSubtitle',
        options: { ns: 'missing' },
      })
    ).toBeUndefined();
  });

  it('still prefers a registered namespace over the `index` fallback', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'about',
        key: 'title',
      })
    ).toBe('About us');
  });

  it('returns undefined when neither the namespace nor `index` has the key', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'translation',
        key: 'login.unknownKey',
      })
    ).toBeUndefined();
  });
});

describe('resolveTranslation fallback namespaces', () => {
  it('skips unregistered fallback namespaces and resolves from the next one', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'translation',
        key: 'title',
        fallbackNamespaces: ['missing', 'about'],
      })
    ).toBe('About us');
  });

  it('applies the fallback namespaces after an explicit `ns:` prefix', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'translation',
        key: 'missing:title',
        fallbackNamespaces: ['about'],
      })
    ).toBe('About us');
  });

  it('never falls back to `index` for a fallback namespace', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: 'about',
        key: 'login.signIn',
        fallbackNamespaces: ['translation'],
      })
    ).toBeUndefined();
  });

  it('tries every namespace of a default namespace list in order', () => {
    expect(
      resolveTranslation({
        locale: 'en',
        namespace: ['missing', 'about'],
        key: 'title',
      })
    ).toBe('About us');
  });
});

describe('resolveTranslation with build-converted i18next JSON', () => {
  // Content as `syncJSON({ format: 'i18next' })` compiles it (issue #549).
  registry.app = i18nextToIntlayerFormatter({
    shortcut: 'Press {Ctrl+K} to search',
    strayBrace: 'A } B',
    inbox: {
      unread_one: '{{count}} unread message',
      unread_other: '{{count}} unread messages',
    },
    summary: 'You have $t(inbox.unread, {"count": {{count}} }).',
    spaced: '{{ name }} / {{- name}}',
    icuPlural: '{count, plural, one {# item} other {# items}}',
    greeting: 'Hello {name}, {{name}}',
  });

  const translate = (key: string, options?: Record<string, unknown>) =>
    resolveTranslation({
      locale: 'en',
      namespace: 'app',
      key,
      options,
      escapeValue: true,
    });

  it('keeps single-brace text literal, as i18next does', () => {
    expect(translate('shortcut')).toBe('Press {Ctrl+K} to search');
    expect(translate('strayBrace')).toBe('A } B');
  });

  it('resolves `$t(key, options)` nesting', () => {
    expect(translate('summary', { count: 3 })).toBe(
      'You have 3 unread messages.'
    );
  });

  it('prints single braces and ICU blocks as text, as i18next does', () => {
    expect(translate('icuPlural', { count: 2 })).toBe(
      '{count, plural, one {# item} other {# items}}'
    );
    expect(translate('greeting', { name: 'John' })).toBe('Hello {name}, John');
  });

  it('resolves spaced `{{ name }}` escaped and `{{- name}}` unescaped', () => {
    expect(translate('spaced', { name: '<b>' })).toBe('&lt;b&gt; / <b>');
  });
});

describe('resolveTranslation plural suffixes', () => {
  registry.cart = i18nextToIntlayerFormatter({
    items_zero: 'Your cart is empty',
    items_one: '{{count}} item',
    items_other: '{{count}} items',
    gift_male_zero: 'No gift for him',
    gift_male_other: '{{count}} gifts for him',
    place_ordinal_one: '{{count}}st',
    place_ordinal_other: '{{count}}th',
  });

  const translate = (
    key: string,
    options: Record<string, unknown>,
    locale = 'en'
  ) => resolveTranslation({ locale, namespace: 'cart', key, options });

  it('reads `key_zero` for a count of 0, as i18next does in every language', () => {
    expect(translate('items', { count: 0 })).toBe('Your cart is empty');
    // French puts 0 in the `one` category: `_zero` still wins
    expect(translate('items', { count: 0 }, 'fr')).toBe('Your cart is empty');
  });

  it('keeps the CLDR category for other counts', () => {
    expect(translate('items', { count: 1 })).toBe('1 item');
    expect(translate('items', { count: 2 })).toBe('2 items');
  });

  it('reads `key_context_zero` for a count of 0 with a context', () => {
    expect(translate('gift', { count: 0, context: 'male' })).toBe(
      'No gift for him'
    );
    expect(translate('gift', { count: 4, context: 'male' })).toBe(
      '4 gifts for him'
    );
  });

  it('never reads `key_zero` for an ordinal', () => {
    expect(translate('place', { count: 0, ordinal: true })).toBe('0th');
  });
});

describe('getInterpolationValues', () => {
  it('leaves values unescaped by default', () => {
    expect(getInterpolationValues({ name: '<b>x</b>' })).toEqual({
      name: '<b>x</b>',
      '-name': '<b>x</b>',
    });
  });

  it('escapes nested strings and keeps the raw value under `-name`', () => {
    expect(
      getInterpolationValues(
        { user: { name: `Tom & "Jerry's"` }, tags: ['<a>'], count: 2 },
        true
      )
    ).toEqual({
      user: { name: 'Tom &amp; &quot;Jerry&#39;s&quot;' },
      '-user': { name: `Tom & "Jerry's"` },
      tags: ['&lt;a&gt;'],
      '-tags': ['<a>'],
      count: 2,
      '-count': 2,
    });
  });

  it('lets a per-call `interpolation.escapeValue` override the instance', () => {
    expect(
      getInterpolationValues(
        { name: '<b>', interpolation: { escapeValue: false } },
        true
      ).name
    ).toBe('<b>');
  });
});
