import type { i18n } from 'i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
  internationalization: mockConfig.internationalization,
}));

const registry = vi.hoisted(
  () =>
    ({
      app: { title: 'Dashboard', greeting: 'Hello {{name}}' },
      common: { actions: { save: 'Save' } },
    }) as Record<string, unknown>
);

// Plain functions, not `vi.fn`: this package's vitest config resets mocks
// before each test.
vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => registry,
}));

vi.mock('@intlayer/core/interpreter', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/core/interpreter')>()),
  getIntlayer: (namespace: string) => registry[namespace],
}));

import { createTranslationApi } from './createTranslationApi';
import { setI18n } from './globalI18n';

/** Registers an i18n instance carrying only the given options. */
const registerInstanceOptions = (options: Record<string, unknown>): void =>
  setI18n({ options } as unknown as i18n);

const createAppTranslationApi = () =>
  createTranslationApi({
    locale: 'en',
    setLocale: () => {},
    availableLocales: ['en', 'fr'],
    namespace: 'app',
  });

describe('createTranslationApi fallbackNS', () => {
  afterEach(() => {
    setI18n(null as unknown as i18n);
  });

  it('resolves from the fallbackNS of the registered instance', () => {
    registerInstanceOptions({ fallbackNS: ['common'] });
    const { translate, i18n: i18nFacade } = createAppTranslationApi();

    expect(translate('actions.save')).toBe('Save');
    expect(i18nFacade.exists('actions.save')).toBe(true);
    expect(i18nFacade.getFixedT(null, 'app')('actions.save')).toBe('Save');
    expect(translate('title')).toBe('Dashboard');
  });

  it('echoes the key when no instance declares a fallbackNS', () => {
    const { translate } = createAppTranslationApi();

    expect(translate('actions.save')).toBe('actions.save');
  });

  it('does not HTML-escape values, React escapes rendered text', () => {
    registerInstanceOptions({ fallbackNS: 'common' });
    const { translate } = createAppTranslationApi();

    expect(translate('greeting', { name: '<b>x</b>' })).toBe('Hello <b>x</b>');
  });
});
