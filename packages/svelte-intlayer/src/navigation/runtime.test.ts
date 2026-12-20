// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';

// `prefix-no-default` keeps English unprefixed
vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      mode: 'prefix-no-default',
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
  };

  return { ...config, default: config };
});

import { intlayerStore } from '../client/intlayerStore';
import { localizeFunction } from './runtime';

describe('navigation runtime (Svelte)', () => {
  it('localizes goto for the current locale at each call', () => {
    const goto = vi.fn();
    const localizedGoto = localizeFunction(goto);

    intlayerStore.setLocale('fr');
    localizedGoto('/about', { replaceState: true });
    intlayerStore.setLocale('en');
    localizedGoto('/about');

    expect(goto.mock.calls).toEqual([
      ['/fr/about', { replaceState: true }],
      ['/about'],
    ]);
  });
});
