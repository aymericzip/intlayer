import { describe, expect, it, vi } from 'bun:test';
import { renderHook } from '@testing-library/react';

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
  getLocaleInStorage,
  setLocaleInStorage,
  useLocaleStorage,
} from './useLocaleStorage';

describe('getLocaleInStorage', () => {
  it('reads the stored locale, and sees every write made through intlayer', () => {
    // oxlint-disable-next-line unicorn/no-document-cookie -- seeds the stored locale
    document.cookie = 'INTLAYER_LOCALE=fr';

    expect(getLocaleInStorage()).toBe('fr');

    setLocaleInStorage('es');
    expect(getLocaleInStorage()).toBe('es');

    const { result } = renderHook(() => useLocaleStorage());

    result.current.setLocale('fr');
    expect(getLocaleInStorage()).toBe('fr');
  });
});
