// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';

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

import { getIntlayerClient } from './installIntlayer';
import { useLocale } from './useLocale';
import { getLocaleInStorage } from './useLocaleStorage';

describe('useLocale', () => {
  it('persists the locale before notifying subscribers', () => {
    getIntlayerClient().setLocale('en');
    const { setLocale, subscribe } = useLocale();

    // A render triggered by the change reads the locale back from storage
    // (e.g. the `intlayer` formatters): it must already see the new one.
    const storedLocales: unknown[] = [];
    const unsubscribe = subscribe(() =>
      storedLocales.push(getLocaleInStorage())
    );

    setLocale('fr');
    unsubscribe();

    expect(storedLocales).toEqual(['fr']);
  });
});
