import { afterEach, describe, expect, it, vi } from 'bun:test';
import { createRoot } from 'solid-js';

const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', basePath: '' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { getPathWithoutLocale } from '@intlayer/core/localization';
import { usePathname } from './usePathname';

describe('usePathname', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('renders the server value until mounted, then the browser URL', async () => {
    window.history.replaceState(null, '', '/fr/about');

    let readDuringSetup: string | undefined;
    let pathname: (() => string) | undefined;

    const dispose = createRoot((disposeRoot) => {
      pathname = usePathname();
      // What hydration renders: the value of the server
      readDuringSetup = pathname();

      return disposeRoot;
    });

    expect(readDuringSetup).toBe(getPathWithoutLocale(''));

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(pathname?.()).toBe('/about');

    dispose();
  });

  it('reads the browser URL at once outside a component', () => {
    window.history.replaceState(null, '', '/fr/contact');

    expect(usePathname()()).toBe('/contact');
  });

  it('removes the base path before the locale', () => {
    mockConfig.routing.basePath = '/app';

    try {
      window.history.replaceState(null, '', '/app/fr/contact');
      expect(usePathname()()).toBe('/contact');

      window.history.replaceState(null, '', '/app');
      expect(usePathname()()).toBe('/');
    } finally {
      mockConfig.routing.basePath = '';
    }
  });
});
