// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
  };
  return { ...config, default: config };
});

import { IntlayerClient } from './installIntlayer';

describe('IntlayerClient', () => {
  it('notifies only the variant subscribers of a variant change', () => {
    const client = new IntlayerClient('en');
    const localeListener = vi.fn();
    const variantListener = vi.fn();

    client.subscribe(localeListener);
    client.subscribeVariant(variantListener);
    client.setVariant('promo');

    expect(client.variant).toBe('promo');
    expect(variantListener).toHaveBeenCalledWith('promo');
    expect(localeListener).not.toHaveBeenCalled();
  });

  it('notifies only the locale subscribers of a locale change', () => {
    const client = new IntlayerClient('en');
    const localeListener = vi.fn();
    const variantListener = vi.fn();

    client.subscribe(localeListener);
    client.subscribeVariant(variantListener);
    client.setLocale('fr');

    expect(localeListener).toHaveBeenCalledWith('fr');
    expect(variantListener).not.toHaveBeenCalled();
  });

  it('notifies nothing when the variant does not change', () => {
    const client = new IntlayerClient('en', true, 'promo');
    const variantListener = vi.fn();

    client.subscribeVariant(variantListener);
    client.setVariant('promo');

    expect(variantListener).not.toHaveBeenCalled();
  });
});
