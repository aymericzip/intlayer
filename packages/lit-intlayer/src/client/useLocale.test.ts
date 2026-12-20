// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';
import type { ReactiveControllerHost } from 'lit';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: {
        cookies: [{ name: 'INTLAYER_LOCALE', attributes: {} }],
        localStorage: [],
        sessionStorage: [],
      },
    },
    editor: { enabled: false },
  };
  return { ...config, default: config };
});

import { getIntlayerClient, installIntlayer } from './installIntlayer';
import { LocaleController } from './useLocale';
import { getLocaleInStorage } from './useLocaleStorage';

/** A host that only records the controllers and updates it is given. */
const createHost = (): ReactiveControllerHost => ({
  addController: () => {},
  removeController: () => {},
  requestUpdate: () => {},
  updateComplete: Promise.resolve(true),
});

describe('LocaleController', () => {
  it('persists the locale before notifying subscribers', () => {
    const client = getIntlayerClient();
    client.setLocale('en');
    const localeController = new LocaleController(createHost());

    // A render triggered by the change reads the locale back from storage
    // (e.g. the `intlayer` formatters): it must already see the new one.
    const storedLocales: unknown[] = [];
    const unsubscribe = client.subscribe(() =>
      storedLocales.push(getLocaleInStorage())
    );

    localeController.setLocale('fr');
    unsubscribe();

    expect(storedLocales).toEqual(['fr']);
  });

  it('takes the locale installed after the element constructs', () => {
    getIntlayerClient().setLocale('en');
    const requestUpdate = vi.fn();
    const localeController = new LocaleController({
      ...createHost(),
      requestUpdate,
    });
    localeController.hostConnected();

    // `installIntlayer` in `connectedCallback`, with the page locale
    installIntlayer({ locale: 'fr' });
    localeController.hostDisconnected();

    expect(localeController.locale).toBe('fr');
    expect(requestUpdate).toHaveBeenCalled();
  });
});
