import { afterEach, describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
    routing: {
      mode: 'prefix-no-default',
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
    analytics: { enabled: false },
    auth: {},
  };
  return { ...config, default: config };
});

import {
  createEnvironmentInjector,
  type EnvironmentInjector,
  Injector,
  runInInjectionContext,
} from '@angular/core';
import { INTLAYER_TOKEN, provideIntlayer } from './installIntlayer';
import { createIntlayerClient } from './intlayerToken';
import { localize } from './localize';

/** One app injector, as `bootstrapApplication` creates per render. */
const createAppInjector = (): EnvironmentInjector =>
  createEnvironmentInjector(
    provideIntlayer(),
    Injector.NULL as EnvironmentInjector
  );

describe('provideIntlayer', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gives each server app its own provider', () => {
    vi.stubGlobal('window', undefined);

    const firstApp = createAppInjector();
    const secondApp = createAppInjector();

    firstApp.get(INTLAYER_TOKEN).setLocale('fr');
    secondApp.get(INTLAYER_TOKEN).setLocale('es');

    expect(firstApp.get(INTLAYER_TOKEN)).not.toBe(
      secondApp.get(INTLAYER_TOKEN)
    );
    expect(firstApp.get(INTLAYER_TOKEN).locale()).toBe('fr');
    expect(secondApp.get(INTLAYER_TOKEN).locale()).toBe('es');
  });

  it('returns the provider of the current server app from createIntlayerClient', () => {
    vi.stubGlobal('window', undefined);

    const app = createAppInjector();
    app.get(INTLAYER_TOKEN).setLocale('fr');

    runInInjectionContext(app, () => {
      expect(createIntlayerClient()).toBe(app.get(INTLAYER_TOKEN));

      const navigate = vi.fn();
      localize(navigate)('/about');

      expect(navigate).toHaveBeenCalledWith('/fr/about');
    });
  });

  it('shares the client singleton in the browser', () => {
    const firstApp = createAppInjector();
    const secondApp = createAppInjector();

    expect(firstApp.get(INTLAYER_TOKEN)).toBe(secondApp.get(INTLAYER_TOKEN));
    expect(firstApp.get(INTLAYER_TOKEN)).toBe(createIntlayerClient());
  });
});
