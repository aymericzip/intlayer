import { afterEach, describe, expect, it, vi } from 'bun:test';
import { get } from 'svelte/store';

const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', basePath: '' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

/** `onMount` callbacks of the simulated component; `null` outside one */
const mountCallbacks = vi.hoisted(() => ({
  current: null as (() => void)[] | null,
}));

vi.mock('svelte', () => ({
  onMount: (callback: () => void) => {
    // Svelte throws `lifecycle_outside_component` outside a component
    if (!mountCallbacks.current) throw new Error('lifecycle_outside_component');

    mountCallbacks.current.push(callback);
  },
}));

import { usePathname } from './usePathname';

describe('usePathname', () => {
  afterEach(() => {
    mountCallbacks.current = null;
    window.history.replaceState(null, '', '/');
  });

  it('serves the server value until mounted, then the browser URL', () => {
    window.history.replaceState(null, '', '/fr/about');
    mountCallbacks.current = [];

    const pathname = usePathname();
    const values: string[] = [];
    const unsubscribe = pathname.subscribe((value) => values.push(value));

    // What hydration renders: the value of the server (`readable('')`)
    expect(values).toEqual(['']);

    for (const callback of mountCallbacks.current) callback();

    expect(get(pathname)).toBe('/about');

    unsubscribe();
  });

  it('reads the browser URL at once outside a component', () => {
    window.history.replaceState(null, '', '/fr/contact');

    expect(get(usePathname())).toBe('/contact');
  });

  it('removes the base path before the locale', () => {
    mockConfig.routing.basePath = '/app';

    try {
      window.history.replaceState(null, '', '/app/fr/contact');
      expect(get(usePathname())).toBe('/contact');

      window.history.replaceState(null, '', '/app');
      expect(get(usePathname())).toBe('/');
    } finally {
      mockConfig.routing.basePath = '';
    }
  });
});
