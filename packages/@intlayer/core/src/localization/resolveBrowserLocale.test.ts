import { describe, expect, it, vi } from 'bun:test';

const storage = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('../utils/localeStorage', () => ({
  getLocaleFromStorageClient: storage.read,
}));
vi.mock('@intlayer/config/built', () => ({
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  routing: { mode: 'no-prefix' },
}));
import { getPreloadLocale, resolveBrowserLocale } from './resolveBrowserLocale';

describe('getPreloadLocale', () => {
  it('refreshes a storage-based locale between navigations to the same URL', () => {
    vi.stubGlobal('window', {
      location: { pathname: '/settings', search: '' },
    });
    try {
      storage.read.mockReturnValue('fr');
      expect(getPreloadLocale(true)).toBe('fr');
      expect(getPreloadLocale()).toBe('fr');
      expect(storage.read).toHaveBeenCalledTimes(1);

      storage.read.mockReturnValue('en');
      expect(getPreloadLocale(true)).toBe('en');
      expect(getPreloadLocale()).toBe('en');
      expect(storage.read).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('resolveBrowserLocale', () => {
  it('lets a locale of the URL win over the domain', () => {
    const domains = { en: 'site.com', fr: 'site.fr' } as never;
    const resolveAt = (pathname: string, search = ''): void => {
      vi.stubGlobal('window', {
        location: { hostname: 'site.fr', pathname, search },
      });
    };

    try {
      resolveAt('/about');
      for (const mode of [
        'prefix-no-default',
        'prefix-all',
        'no-prefix',
        'search-params',
      ] as const) {
        expect(resolveBrowserLocale({ mode, domains })).toBe('fr' as never);
      }

      resolveAt('/en/about');
      expect(resolveBrowserLocale({ mode: 'prefix-no-default', domains })).toBe(
        'en' as never
      );

      resolveAt('/about', '?locale=en');
      expect(resolveBrowserLocale({ mode: 'search-params', domains })).toBe(
        'en' as never
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
