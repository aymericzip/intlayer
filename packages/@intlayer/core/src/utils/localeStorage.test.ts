// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
    routing: {
      storage: {
        cookies: [{ name: 'INTLAYER_LOCALE', attributes: {} }],
        localStorage: [],
        sessionStorage: [],
      },
    },
  };
  return { ...config, default: config };
});

import {
  getCachedLocaleFromStorageClient,
  localeStorageOptions,
  setLocaleInStorageClient,
} from './localeStorage';

describe('getCachedLocaleFromStorageClient', () => {
  it('reads storage once, until intlayer writes a new locale', () => {
    // oxlint-disable-next-line unicorn/no-document-cookie -- seeds the stored locale
    document.cookie = 'INTLAYER_LOCALE=fr';
    expect(getCachedLocaleFromStorageClient()).toBe('fr');

    // A write outside intlayer is not seen: the read is cached
    // oxlint-disable-next-line unicorn/no-document-cookie -- external write
    document.cookie = 'INTLAYER_LOCALE=en';
    expect(getCachedLocaleFromStorageClient()).toBe('fr');

    setLocaleInStorageClient('es', localeStorageOptions);
    expect(getCachedLocaleFromStorageClient()).toBe('es');
  });
});

describe('setLocaleInStorageClient', () => {
  it('writes the cookie synchronously with the default options', () => {
    // Chrome exposes the Cookie Store API, whose writes land asynchronously
    vi.stubGlobal('cookieStore', { set: () => Promise.resolve() });

    setLocaleInStorageClient('fr', localeStorageOptions);
    expect(document.cookie).toContain('INTLAYER_LOCALE=fr');

    // A navigation started right after the switch must carry the new locale
    setLocaleInStorageClient('en', localeStorageOptions);
    expect(document.cookie).toContain('INTLAYER_LOCALE=en');

    vi.unstubAllGlobals();
  });

  it('prefers setCookieStore and only falls back when it throws', () => {
    const setCookieString = vi.fn();

    setLocaleInStorageClient('es', {
      setCookieStore: vi.fn(),
      setCookieString,
    });
    expect(setCookieString).not.toHaveBeenCalled();

    setLocaleInStorageClient('es', {
      setCookieStore: () => {
        throw new Error('Cookie Store API unavailable');
      },
      setCookieString,
    });
    expect(setCookieString).toHaveBeenCalledWith(
      'INTLAYER_LOCALE',
      'INTLAYER_LOCALE=es'
    );
  });
});
