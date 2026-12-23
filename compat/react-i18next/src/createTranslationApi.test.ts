import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { i18n } from 'i18next';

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

// Plain functions, not `vi.fn`: this package's test config resets mocks
// before each test.
vi.mock('@intlayer/entry', () => ({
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

describe('createTranslationApi instance settings', () => {
  afterEach(() => {
    setI18n(null as unknown as i18n);
  });

  it('reads the separators of the registered instance', () => {
    registerInstanceOptions({ keySeparator: '/', nsSeparator: '|' });
    const { translate } = createAppTranslationApi();

    expect(translate('common|actions/save')).toBe('Save');
  });

  it('reads the options an instance receives after the render', () => {
    const { translate } = createAppTranslationApi();
    registerInstanceOptions({ fallbackNS: 'common' });

    expect(translate('actions.save')).toBe('Save');
  });

  it('gives getFixedT() the defaults, key lists and prefix of t()', () => {
    const { i18n: i18nFacade } = createAppTranslationApi();
    const translate = i18nFacade.getFixedT(null, 'common', 'actions');

    expect(translate('save')).toBe('Save');
    expect(translate(['missing', 'save'])).toBe('Save');
    expect(translate('missing')).toBe('actions.missing');
    expect(translate('missing', 'Hi {{name}}', { name: 'Ada' })).toBe('Hi Ada');
    expect(translate('missing', { defaultValue: 'Default' })).toBe('Default');
  });
});

describe('createTranslationApi selectors', () => {
  type Translate = (key: unknown, options?: object) => string;

  it('resolves selector keys in t(), exists() and getFixedT()', () => {
    const { translate, i18n: i18nFacade } = createAppTranslationApi();

    expect((translate as Translate)(($: { title: string }) => $.title)).toBe(
      'Dashboard'
    );
    expect(
      (i18nFacade.exists as (key: unknown) => boolean)(
        ($: { title: string }) => $.title
      )
    ).toBe(true);
    expect(
      (i18nFacade.getFixedT(null, 'common') as Translate)(
        ($: { actions: { save: string } }) => $.actions.save
      )
    ).toBe('Save');
  });

  it('accepts a selector as keyPrefix', () => {
    const { translate } = createTranslationApi({
      locale: 'en',
      setLocale: () => {},
      availableLocales: ['en'],
      namespace: 'common',
      keyPrefix: ($: { actions: object }) => $.actions,
    });

    expect((translate as Translate)(($: { save: string }) => $.save)).toBe(
      'Save'
    );
  });
});
