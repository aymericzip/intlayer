import { describe, expect, it, mock } from 'bun:test';

const configuration = {
  log: { mode: 'disabled' },
  internationalization: {
    defaultLocale: 'en',
    locales: ['en', 'fr'],
    requiredLocales: ['en'],
  },
};

mock.module('@intlayer/config/built', () => ({
  ...configuration,
  default: configuration,
}));

mock.module('@intlayer/entry', () => ({
  getDictionaries: () => ({
    'nested-target': {
      key: 'nested-target',
      content: {
        title: {
          nodeType: 'translation',
          translation: { en: 'Nested title', fr: 'Titre imbriqué' },
        },
      },
    },
  }),
}));

mock.module('@intlayer/config/logger', () => ({
  colorizeKey: (key: string) => key,
  getAppLogger: () => () => undefined,
}));

/**
 * `getNesting` → `getIntlayer` → `getContent` → plugins → `getNesting` is an
 * import cycle. A bundler that evaluates `getNesting` first (Next.js 15
 * Turbopack) reaches the plugins while `getNesting` is not initialized yet:
 * they must not read it while the module evaluates.
 */
describe('getNesting import cycle', () => {
  it('evaluates getNesting before the plugins that resolve nested nodes', async () => {
    const { getNesting } = await import('./getNesting');

    expect(
      getNesting('nested-target', 'title', {
        dictionaryKey: 'parent',
        keyPath: [],
        locale: 'fr',
      })
    ).toBe('Titre imbriqué');
  });

  it('resolves a nested node through the nested plugin', async () => {
    const { nestedPlugin } = await import('./getContent/plugins');
    const plugin = nestedPlugin('en');

    expect(
      plugin.transform(
        {
          nodeType: 'nested',
          nested: { dictionaryKey: 'nested-target', path: 'title' },
        },
        { dictionaryKey: 'parent', keyPath: [] },
        (node) => node
      )
    ).toBe('Nested title');
  });
});
