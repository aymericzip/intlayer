import { createInstance } from '@intlayer/i18next';
import type { i18n } from 'i18next';
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { IntlayerProvider, useLocale } from 'react-intlayer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Every `@intlayer/config/built` export: `useLocale` (react-intlayer) reads
// several of them
const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'de'] },
  routing: { mode: 'prefix-no-default', storage: [], basePath: '' },
  editor: { enabled: false },
  analytics: {},
  dictionary: {},
  content: {},
  system: {},
  log: { mode: 'disabled' },
  ai: {},
  build: {},
  compiler: {},
  schemas: {},
  plugins: [],
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

const registry = vi.hoisted(
  () =>
    ({
      en: { translation: { title: 'Hello' } },
      fr: { translation: { title: 'Bonjour' } },
      de: { translation: { title: 'Hallo' } },
    }) as Record<string, Record<string, unknown>>
);

// Plain functions, not `vi.fn`: this package's vitest config resets mocks
// before each test.
vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => registry.en,
}));

vi.mock('@intlayer/core/interpreter', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@intlayer/core/interpreter')>()),
  getIntlayer: (namespace: string, locale = 'en') =>
    registry[locale]?.[namespace],
}));

import type { I18nFacade } from './createTranslationApi';
import { setI18n } from './globalI18n';
import { I18nextProvider } from './I18nextProvider';
import { initReactI18next } from './initReactI18next';
import { useTranslationLoose } from './useTranslation';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

/** The latest `i18n` facade and provider locale seen by {@link Probe}. */
const seen: { facade?: I18nFacade; providerLocale?: string } = {};

/** Renders `title` and records the facade and the provider's locale. */
const Probe = () => {
  const { t, i18n: facade } = useTranslationLoose();
  const { locale } = useLocale();
  useEffect(() => {
    seen.facade = facade as unknown as I18nFacade;
    seen.providerLocale = locale;
  });
  return <>{t('title')}</>;
};

let container: HTMLDivElement;
let root: Root;

const render = async (element: React.ReactNode): Promise<void> => {
  await act(async () => {
    root.render(element);
  });
};

/** A compat i18next instance registered through `initReactI18next`. */
const createRegisteredInstance = async (lng?: string): Promise<i18n> => {
  const instance = createInstance();
  instance.use(initReactI18next);
  await instance.init(lng ? { lng } : {});
  return instance;
};

describe('useActiveLocale', () => {
  beforeEach(() => {
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    setI18n(null as unknown as i18n);
    document.cookie = 'INTLAYER_LOCALE=; Max-Age=0';
    localStorage.clear();
  });

  it("renders the instance's `init({ lng })` language", async () => {
    await createRegisteredInstance('fr');

    await render(
      <IntlayerProvider locale="en">
        <Probe />
      </IntlayerProvider>
    );

    expect(container.textContent).toBe('Bonjour');
    expect(seen.providerLocale).toBe('fr');
  });

  it('keeps the provider locale while the instance has no language', async () => {
    await createRegisteredInstance();

    await render(
      <IntlayerProvider locale="de">
        <Probe />
      </IntlayerProvider>
    );

    expect(container.textContent).toBe('Hallo');
  });

  it("follows the instance's `changeLanguage()`", async () => {
    const instance = await createRegisteredInstance('en');

    await render(
      <IntlayerProvider locale="en">
        <Probe />
      </IntlayerProvider>
    );
    await act(async () => {
      await instance.changeLanguage('de');
    });

    expect(container.textContent).toBe('Hallo');
    expect(seen.providerLocale).toBe('de');
    expect(seen.facade?.language).toBe('de');
  });

  it("follows the instance's `changeLanguage()` without a provider", async () => {
    const instance = await createRegisteredInstance('en');

    await render(<Probe />);
    await act(async () => {
      await instance.changeLanguage('fr');
    });

    expect(container.textContent).toBe('Bonjour');
  });

  it("forwards the facade's `changeLanguage()` to the instance", async () => {
    const instance = await createRegisteredInstance('en');

    await render(
      <IntlayerProvider locale="en">
        <Probe />
      </IntlayerProvider>
    );
    await act(async () => {
      await seen.facade?.changeLanguage('fr');
    });

    expect(container.textContent).toBe('Bonjour');
    expect(instance.language).toBe('fr');
  });

  it('pushes a provider locale change into the instance', async () => {
    const instance = await createRegisteredInstance('en');

    await render(
      <IntlayerProvider locale="en">
        <Probe />
      </IntlayerProvider>
    );
    await render(
      <IntlayerProvider locale="de">
        <Probe />
      </IntlayerProvider>
    );

    expect(container.textContent).toBe('Hallo');
    expect(instance.language).toBe('de');
  });

  it('ignores an instance language that is not a configured locale', async () => {
    await createRegisteredInstance('it');

    await render(
      <IntlayerProvider locale="fr">
        <Probe />
      </IntlayerProvider>
    );

    expect(container.textContent).toBe('Bonjour');
  });

  it('registers the `I18nextProvider` instance', async () => {
    const instance = createInstance();
    await instance.init({ lng: 'de' });

    await render(
      <I18nextProvider i18n={instance}>
        <Probe />
      </I18nextProvider>
    );

    expect(container.textContent).toBe('Hallo');
  });
});
