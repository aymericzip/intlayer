import { describe, expect, it, vi } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import { getLocale } from './getLocale';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: {
      locales: [Locales.ENGLISH, Locales.FRENCH],
      defaultLocale: Locales.ENGLISH,
    },
    routing: {
      storage: {
        cookies: [{ name: 'INTLAYER_LOCALE', attributes: {} }],
        localStorage: [],
        sessionStorage: [],
        headers: [{ name: 'accept-language' }],
      },
    },
  };
  return {
    ...config,
    default: config,
  };
});

describe('getLocale', () => {
  it('should return locale from cookie if present', async () => {
    const ctx = {
      getCookie: vi.fn((name: string) =>
        name === 'INTLAYER_LOCALE' ? Locales.FRENCH : undefined
      ),
      getHeader: vi.fn(),
    };

    const locale = await getLocale(ctx);
    expect(locale).toBe(Locales.FRENCH);
  });

  it('should return locale from accept-language header if no cookie', async () => {
    const ctx = {
      getCookie: vi.fn(),
      getHeader: vi.fn((name: string) =>
        name === 'accept-language' ? 'fr-FR,fr;q=0.9,en;q=0.8' : undefined
      ),
    };

    const locale = await getLocale(ctx);
    expect(locale).toBe(Locales.FRENCH);
  });

  it('should return default locale if no cookie and no accept-language header', async () => {
    const ctx = {
      getCookie: vi.fn(),
      getHeader: vi.fn(),
    };

    const locale = await getLocale(ctx);
    expect(locale).toBe(Locales.ENGLISH);
  });

  it('should return default locale if ctx is empty', async () => {
    const locale = await getLocale();
    expect(locale).toBe(Locales.ENGLISH);
  });
});
