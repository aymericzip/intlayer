// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      mode: 'prefix-no-default',
      storage: {
        cookies: [],
        localStorage: [],
        sessionStorage: [],
      },
    },
    editor: { enabled: false },
  };
  return { ...config, default: config };
});

// The package entry imports analytics lazily; keep it inert
vi.mock('@intlayer/analytics/isEnabled', () => ({ isEnabled: false }));

import { useLocaleStorage } from '../index';

describe('useLocaleStorage', () => {
  it('is exported by the package entry, like in react-intlayer', () => {
    expect(typeof useLocaleStorage).toBe('function');
  });

  it('returns the storage reader and writer', () => {
    const localeStorage = useLocaleStorage(false);

    expect(typeof localeStorage.getLocale).toBe('function');
    expect(typeof localeStorage.setLocale).toBe('function');
  });
});
