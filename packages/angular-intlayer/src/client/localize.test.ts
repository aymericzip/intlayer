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

import { createIntlayerClient } from './intlayerToken';
import { localize } from './localize';

describe('localize', () => {
  it('localizes the destination of a function for the current locale', () => {
    createIntlayerClient().setLocale('fr');
    const navigate = vi.fn();

    localize(navigate)('/about', { replace: true });

    expect(navigate).toHaveBeenCalledWith('/fr/about', { replace: true });
  });

  it('localizes the methods of a router object', () => {
    createIntlayerClient().setLocale('fr');
    const router = { navigateByUrl: vi.fn(), navigate: vi.fn() };
    const localizedRouter = localize(router);

    localizedRouter.navigateByUrl('/about');
    localizedRouter.navigate(['/products', 42]);

    expect(router.navigateByUrl).toHaveBeenCalledWith('/fr/about');
    expect(router.navigate).toHaveBeenCalledWith(['/fr/products', 42]);
  });

  it('keeps relative and external destinations', () => {
    createIntlayerClient().setLocale('fr');
    const navigate = vi.fn();

    localize(navigate)('../about');
    localize(navigate)('https://github.com');

    expect(navigate.mock.calls).toEqual([['../about'], ['https://github.com']]);
  });
});
