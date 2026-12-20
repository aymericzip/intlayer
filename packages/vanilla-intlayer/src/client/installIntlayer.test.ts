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

import {
  getIntlayerClient,
  IntlayerClient,
  installIntlayer,
} from './installIntlayer';

describe('IntlayerClient initial locale', () => {
  it('starts from the stored locale when none is passed', () => {
    // oxlint-disable-next-line unicorn/no-document-cookie -- seeds the stored locale
    document.cookie = 'INTLAYER_LOCALE=fr';

    expect(new IntlayerClient().locale).toBe('fr');
    expect(new IntlayerClient('en').locale).toBe('en');
  });
});

describe('installIntlayer', () => {
  it('applies its locale to a client created before it', () => {
    const client = getIntlayerClient();
    client.setLocale('en');
    const listener = vi.fn();
    const unsubscribe = client.subscribe(listener);

    const installedClient = installIntlayer({ locale: 'fr' });
    unsubscribe();

    expect(installedClient).toBe(client);
    expect(client.locale).toBe('fr');
    expect(listener).toHaveBeenCalledWith('fr');
  });
});
