import { afterEach, describe, expect, it, vi } from 'bun:test';
import { createSSRApp, defineComponent, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr', 'de'] },
  routing: {
    mode: 'prefix-no-default',
    storage: { cookies: [], headers: [], localStorage: [], sessionStorage: [] },
  },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

/** Fresh module state: the browser client is a module-level singleton. */
const importInstall = async () => {
  vi.resetModules();

  return await import('./installIntlayer');
};

/** Renders the locale read with `useLocale` in a new app. */
const renderLocale = async (
  install: (app: ReturnType<typeof createSSRApp>) => void
): Promise<string> => {
  const { useLocale } = await import('./useLocale');
  const LocaleView = defineComponent({
    setup: () => {
      const { locale } = useLocale();

      return () => h('p', locale.value);
    },
  });
  const app = createSSRApp(LocaleView);

  install(app);

  return await renderToString(app);
};

const enableIntlayerDevtools = vi.fn();

vi.mock('../devtools', () => ({ enableIntlayerDevtools }));

describe('installIntlayer devtools', () => {
  const { NODE_ENV } = process.env;

  afterEach(() => {
    process.env.NODE_ENV = NODE_ENV;
    delete process.env.INTLAYER_DEVTOOLS_ENABLED;
    enableIntlayerDevtools.mockClear();
  });

  it.each([
    ['development', undefined, 1],
    ['development', 'false', 0],
    ['production', undefined, 0],
  ])('in %s with the flag %p: %p call', async (nodeEnv, flag, callCount) => {
    process.env.NODE_ENV = nodeEnv;
    if (flag) process.env.INTLAYER_DEVTOOLS_ENABLED = flag;

    const { installIntlayer } = await importInstall();
    installIntlayer(createSSRApp({ render: () => null }));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(enableIntlayerDevtools).toHaveBeenCalledTimes(callCount);
  });
});

describe('installIntlayer', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gives each server app its own locale', async () => {
    vi.stubGlobal('window', undefined);
    const { createIntlayerClient, installIntlayer } = await importInstall();

    const frenchApp = createSSRApp({ render: () => null });
    const germanApp = createSSRApp({ render: () => null });

    installIntlayer(frenchApp, { locale: 'fr' });
    installIntlayer(germanApp, { locale: 'de' });

    // A locale set through the client of one app leaves the other one alone
    germanApp.runWithContext(() => createIntlayerClient()).setLocale('en');

    expect(
      frenchApp.runWithContext(() => createIntlayerClient()).locale.value
    ).toBe('fr');
    expect(
      germanApp.runWithContext(() => createIntlayerClient()).locale.value
    ).toBe('en');
  });

  it('renders each server request in the locale it was installed with', async () => {
    vi.stubGlobal('window', undefined);
    const { installIntlayer } = await importInstall();

    const [french, german] = await Promise.all([
      renderLocale((app) => installIntlayer(app, { locale: 'fr' })),
      renderLocale((app) => installIntlayer(app, { locale: 'de' })),
    ]);

    expect(french).toBe('<p>fr</p>');
    expect(german).toBe('<p>de</p>');
  });

  it('shares one client in the browser', async () => {
    const { createIntlayerClient, installIntlayer } = await importInstall();

    const firstApp = createSSRApp({ render: () => null });
    const secondApp = createSSRApp({ render: () => null });

    installIntlayer(firstApp, { locale: 'fr' });
    installIntlayer(secondApp, { locale: 'de' });

    expect(
      secondApp.runWithContext(() => createIntlayerClient()).locale.value
    ).toBe('de');
    expect(createIntlayerClient()).toBe(
      firstApp.runWithContext(() => createIntlayerClient())
    );
  });

  it('applies the locale of a later install to the shared browser client', async () => {
    const { createIntlayerClient, installIntlayer } = await importInstall();

    // Astro mounts a new app per island after a client-side navigation
    installIntlayer(createSSRApp({ render: () => null }), { locale: 'en' });
    installIntlayer(createSSRApp({ render: () => null }), { locale: 'fr' });
    expect(createIntlayerClient().locale.value).toBe('fr');

    // Without a locale, the current one is kept
    installIntlayer(createSSRApp({ render: () => null }));
    expect(createIntlayerClient().locale.value).toBe('fr');
  });
});
