import { afterEach, describe, expect, it, vi } from 'bun:test';

const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', basePath: '' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { usePathname } from './usePathname';

describe('usePathname', () => {
  afterEach(() => {
    mockConfig.routing.basePath = '';
    window.history.replaceState(null, '', '/');
  });

  it('removes the locale', () => {
    window.history.replaceState(null, '', '/fr/contact');

    expect(usePathname().pathname).toBe('/contact');
  });

  it('removes the base path before the locale', () => {
    mockConfig.routing.basePath = '/app';
    window.history.replaceState(null, '', '/app/fr/contact');

    expect(usePathname().pathname).toBe('/contact');
  });
});
