import { describe, expect, it, vi } from 'vitest';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
  internationalization: mockConfig.internationalization,
}));

// `resolveTranslation` checks registry membership (a missing namespace must be
// distinguishable from resolved content), so the registered namespaces are
// declared here to match the `getIntlayer` mock below.
vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: vi.fn(() => ({
    translation: {},
    custom: {},
    flatKeys: {},
    app: {},
    common: {},
  })),
}));

vi.mock('@intlayer/core/interpreter', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/core/interpreter')>()),
  getIntlayer: vi.fn((ns: string, _lang: string) => {
    if (ns === 'translation') {
      return {
        welcome: 'Welcome to our site, {{name}}!',
        goodbye: 'Goodbye!',
        item_one: '{{count}} item',
        item_other: '{{count}} items',
        friend_male: 'A boyfriend',
        friend_female: 'A girlfriend',
        friend: 'A friend',
        nested: 'go to $t(goodbye)',
        list: ['a', 'b'],
      };
    }
    if (ns === 'custom') {
      return {
        hello: 'Hello!',
      };
    }
    if (ns === 'app') {
      return {
        title: 'Dashboard',
        greeting: 'Hello {{name}}',
        rawGreeting: 'Hello {{-name}}',
        userGreeting: 'Hi {{user.name}}',
      };
    }
    if (ns === 'common') {
      return {
        title: 'Common title',
        actions: { save: 'Save' },
      };
    }
    if (ns === 'flatKeys') {
      return {
        'resultsTable.sampleResults': 'Sample Results',
        'resultsTable.bundleSize': 'Bundle Size',
        'hero.viewResults': 'View Results',
      };
    }
    throw new Error('Namespace not found');
  }),
}));

import { createInstance } from './createInstance';

describe('i18next createInstance compatibility layer', () => {
  it('should initialize and return default language and locales', () => {
    const i18n = createInstance({ lng: 'en' });
    expect(i18n.language).toBe('en');
    expect(i18n.languages).toEqual(['en', 'fr']);
    expect(i18n.isInitialized).toBe(false);
  });

  it('should support init() and update initialization status', async () => {
    const i18n = createInstance({ lng: 'en' });
    const t = await i18n.init();
    expect(i18n.isInitialized).toBe(true);
    expect(typeof t).toBe('function');
  });

  it('should translate keys correctly via t() using the mock dictionary', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    // Translate from default namespace
    expect(i18n.t('welcome', { name: 'John' })).toBe(
      'Welcome to our site, John!'
    );
    expect(i18n.t('goodbye')).toBe('Goodbye!');

    // Translate from custom namespace
    expect(i18n.t('custom:hello')).toBe('Hello!');
  });

  it('should fallback to key if not found in dictionary', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();
    expect(i18n.t('nonexistent_key')).toBe('nonexistent_key');
  });

  it('should support changeLanguage()', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();
    expect(i18n.language).toBe('en');

    await i18n.changeLanguage('fr');
    expect(i18n.language).toBe('fr');
  });

  it('should support getFixedT()', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    const t = i18n.getFixedT('en', 'custom');
    expect(t('hello')).toBe('Hello!');
  });

  it('should resolve plural suffixes from count', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    expect(i18n.t('item', { count: 1 })).toBe('1 item');
    expect(i18n.t('item', { count: 4 })).toBe('4 items');
  });

  it('should resolve context suffixes', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    expect(i18n.t('friend', { context: 'male' })).toBe('A boyfriend');
    expect(i18n.t('friend', { context: 'female' })).toBe('A girlfriend');
    expect(i18n.t('friend')).toBe('A friend');
  });

  it('should switch namespace via the ns option', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    expect(i18n.t('hello', { ns: 'custom' })).toBe('Hello!');
  });

  it('should interpolate the defaultValue when the key is missing', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    expect(
      i18n.t('missing', { defaultValue: 'Hi {{name}}', name: 'John' })
    ).toBe('Hi John');
  });

  it('should resolve $t() nesting', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    expect(i18n.t('nested')).toBe('go to Goodbye!');
  });

  it('should return raw objects with returnObjects', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    expect(i18n.t('list', { returnObjects: true })).toEqual(['a', 'b']);
  });

  it('should report key existence including plural forms', async () => {
    const i18n = createInstance({ lng: 'en' });
    await i18n.init();

    expect(i18n.exists('item', { count: 2 })).toBe(true);
    expect(i18n.exists('missing')).toBe(false);
  });

  it('should resolve flat dot-separated keys (i18next flat JSON format)', async () => {
    const i18n = createInstance({ lng: 'en', ns: ['flatKeys'] });
    await i18n.init();

    expect(i18n.t('flatKeys:resultsTable.sampleResults')).toBe(
      'Sample Results'
    );
    expect(i18n.t('flatKeys:resultsTable.bundleSize')).toBe('Bundle Size');
    expect(i18n.t('flatKeys:hero.viewResults')).toBe('View Results');
  });
});

describe('i18next createInstance fallbackNS', () => {
  const options = {
    lng: 'en',
    ns: ['app', 'common'],
    defaultNS: 'app',
    fallbackNS: 'common',
  };

  it('resolves a key that only exists in the fallback namespace', async () => {
    const i18n = createInstance(options);
    await i18n.init(options);

    expect(i18n.t('actions.save')).toBe('Save');
    expect(i18n.exists('actions.save')).toBe(true);
    expect(i18n.getFixedT(null, 'app')('actions.save')).toBe('Save');
  });

  it('accepts an array of fallback namespaces', async () => {
    const i18n = createInstance({
      ...options,
      fallbackNS: ['custom', 'common'],
    });
    await i18n.init();

    expect(i18n.t('actions.save')).toBe('Save');
    expect(i18n.t('hello')).toBe('Hello!');
  });

  it('prefers the requested namespace over the fallback', async () => {
    const i18n = createInstance(options);
    await i18n.init();

    expect(i18n.t('title')).toBe('Dashboard');
  });

  it('applies the fallback after an `ns:` prefix and the `ns` option', async () => {
    const i18n = createInstance(options);
    await i18n.init();

    expect(i18n.t('custom:actions.save')).toBe('Save');
    expect(i18n.t('actions.save', { ns: 'custom' })).toBe('Save');
  });

  it('reads fallbackNS passed to init() only', async () => {
    const i18n = createInstance();
    await i18n.init(options);

    expect(i18n.t('actions.save')).toBe('Save');
    expect(i18n.options.fallbackNS).toBe('common');
  });

  it('still echoes the key when no namespace has it', async () => {
    const i18n = createInstance(options);
    await i18n.init();

    expect(i18n.t('actions.delete')).toBe('actions.delete');
  });
});

describe('i18next createInstance namespaces', () => {
  it('tries every namespace of an `ns` option array', async () => {
    const i18n = createInstance({ lng: 'en', defaultNS: 'app' });
    await i18n.init();

    expect(i18n.t('actions.save', { ns: ['app', 'common'] })).toBe('Save');
  });

  it('tries every namespace of a `defaultNS` array', async () => {
    const i18n = createInstance({ lng: 'en', defaultNS: ['app', 'common'] });
    await i18n.init();

    expect(i18n.t('actions.save')).toBe('Save');
  });

  it('derives the default namespace from the `ns` given to init()', async () => {
    const i18n = createInstance({ lng: 'en', defaultNS: 'translation' });
    await i18n.init({ ns: 'custom' });

    expect(i18n.t('hello')).toBe('Hello!');
  });
});

describe('i18next createInstance escapeValue', () => {
  const name = '<b>x</b>';

  it('escapes interpolated values by default, like i18next', async () => {
    const i18n = createInstance({ lng: 'en', defaultNS: 'app' });
    await i18n.init();

    expect(i18n.t('greeting', { name })).toBe('Hello &lt;b&gt;x&lt;/b&gt;');
    expect(i18n.t('userGreeting', { user: { name: 'A & B' } })).toBe(
      'Hi A &amp; B'
    );
    expect(i18n.t('missing', { defaultValue: 'Hi {{name}}', name })).toBe(
      'Hi &lt;b&gt;x&lt;/b&gt;'
    );
  });

  it('leaves `{{- name}}` placeholders unescaped', async () => {
    const i18n = createInstance({ lng: 'en', defaultNS: 'app' });
    await i18n.init();

    expect(i18n.t('rawGreeting', { name })).toBe('Hello <b>x</b>');
  });

  it('does not escape with `interpolation.escapeValue: false`', async () => {
    const i18n = createInstance({ lng: 'en', defaultNS: 'app' });
    await i18n.init({ interpolation: { escapeValue: false } });

    expect(i18n.t('greeting', { name })).toBe('Hello <b>x</b>');
  });

  it('lets a t() call turn escaping off', async () => {
    const i18n = createInstance({ lng: 'en', defaultNS: 'app' });
    await i18n.init();

    expect(
      i18n.t('greeting', { name, interpolation: { escapeValue: false } })
    ).toBe('Hello <b>x</b>');
  });
});
