import { describe, expect, it, vi } from 'bun:test';

const storage = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock('../utils/localeStorage', () => ({
  getLocaleFromStorageClient: storage.read,
}));
vi.mock('@intlayer/config/built', () => ({
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  routing: { mode: 'no-prefix' },
}));
import { getPreloadLocale } from './resolveBrowserLocale';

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
