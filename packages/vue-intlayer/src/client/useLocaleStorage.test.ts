import { afterEach, describe, expect, it, vi } from 'bun:test';
import { createSSRApp, defineComponent, h, nextTick } from 'vue';

// The locale is kept in `localStorage` only
const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: {
    mode: 'prefix-no-default',
    storage: {
      cookies: [],
      headers: [],
      localStorage: [{ name: 'INTLAYER_LOCALE' }],
      sessionStorage: [],
    },
  },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import * as clientEntry from './index';

/** Renders the stored locale, as a template reading `localeStorage` would */
const StoredLocale = defineComponent({
  setup: () => {
    const { localeStorage } = clientEntry.useLocaleStorage();

    return () => h('p', localeStorage.value ?? 'none');
  },
});

describe('useLocaleStorage', () => {
  it('exports the locale storage helpers from the client entry', () => {
    expect(typeof clientEntry.useLocaleStorage).toBe('function');
    expect(typeof clientEntry.getLocaleInStorage).toBe('function');
    expect(typeof clientEntry.setLocaleInStorage).toBe('function');
    expect('localeInStorage' in clientEntry).toBe(true);
  });

  it('returns the stored locale and its setter', () => {
    const { localeStorage, setLocaleStorage } =
      clientEntry.useLocaleStorage(false);

    expect(typeof setLocaleStorage).toBe('function');
    expect(() => localeStorage.value).not.toThrow();
  });

  it('updates the stored locale after `setLocaleStorage`', () => {
    const { localeStorage, setLocaleStorage } =
      clientEntry.useLocaleStorage(true);

    setLocaleStorage('fr');
    expect(localeStorage.value).toBe('fr');

    setLocaleStorage('en');
    expect(localeStorage.value).toBe('en');
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('hydrates what the server rendered, then shows the stored locale', async () => {
    localStorage.setItem('INTLAYER_LOCALE', 'fr');

    const container = document.createElement('div');
    // The server cannot read the browser storage
    container.innerHTML = '<p>none</p>';
    document.body.appendChild(container);

    const warnings: string[] = [];
    const app = createSSRApp(StoredLocale);
    app.config.warnHandler = (message) => warnings.push(message);
    // Hydration mismatches are reported through `console.error`
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    app.mount(container);

    expect(container.innerHTML).toBe('<p>none</p>');

    await nextTick();

    expect(container.innerHTML).toBe('<p>fr</p>');
    expect(warnings).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();

    app.unmount();
    container.remove();
  });
});
