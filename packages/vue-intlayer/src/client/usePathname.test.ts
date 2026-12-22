import { afterEach, describe, expect, it, vi } from 'bun:test';
import {
  type App,
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  shallowRef,
} from 'vue';
import { renderToString } from 'vue/server-renderer';

const mockConfig = vi.hoisted(() => ({
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', basePath: '' },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { usePathname } from './usePathname';

/** Renders the pathname, as a template reading `usePathname()` would */
const Pathname = defineComponent({
  setup: () => {
    const pathname = usePathname();

    return () => h('p', pathname.value);
  },
});

/** The part of vue-router read by `usePathname` */
const installFakeRouter = (app: App, path: string, base = '') => {
  const currentRoute = shallowRef({ path });

  // Typed as vue-router's `Router` when it is installed: only a part is set
  (app.config.globalProperties as Record<string, unknown>).$router = {
    currentRoute,
    options: { history: { base } },
  };

  return currentRoute;
};

/** Hydrates `markup` and collects the hydration warnings and errors */
const hydrateMarkup = async (
  markup: string,
  setupApp: (app: App) => void = () => {}
) => {
  const container = document.createElement('div');
  container.innerHTML = markup;

  const warnings: string[] = [];
  const app = createSSRApp(Pathname);
  app.config.warnHandler = (message) => warnings.push(message);
  setupApp(app);
  // Hydration mismatches are reported through `console.error`
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

  app.mount(container);
  const hydratedMarkup = container.innerHTML;
  await nextTick();

  return { app, container, consoleError, hydratedMarkup, warnings };
};

describe('usePathname', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('without a router: hydrates the server value, then reads the URL', async () => {
    const serverMarkup = await renderToString(createSSRApp(Pathname));
    window.history.replaceState(null, '', '/fr/about');

    const { app, container, consoleError, hydratedMarkup, warnings } =
      await hydrateMarkup(serverMarkup);

    expect(hydratedMarkup).toBe(serverMarkup);
    expect(container.textContent).toBe('/about');
    expect(warnings).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();

    app.unmount();
  });

  it('with vue-router: the route path on the server and in the browser', async () => {
    const serverApp = createSSRApp(Pathname);
    installFakeRouter(serverApp, '/fr/about', '/docs');
    const serverMarkup = await renderToString(serverApp);

    // The document pathname, as `window.location.pathname`: base included
    expect(serverMarkup).toBe('<p>/docs/fr/about</p>');

    let currentRoute = shallowRef({ path: '' });
    const { app, container, consoleError, warnings } = await hydrateMarkup(
      serverMarkup,
      (clientApp) => {
        currentRoute = installFakeRouter(clientApp, '/fr/about', '/docs');
      }
    );

    expect(container.innerHTML).toBe(serverMarkup);
    expect(warnings).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();

    // Follows client navigations (pushState), not only back/forward
    currentRoute.value = { path: '/fr/contact' };
    await nextTick();

    expect(container.textContent).toBe('/docs/fr/contact');

    app.unmount();
  });

  it('with vue-router: strips the locale of a route without base', async () => {
    const serverApp = createSSRApp(Pathname);
    installFakeRouter(serverApp, '/fr/about');

    expect(await renderToString(serverApp)).toBe('<p>/about</p>');
  });

  it('reads the browser URL at once outside a component', () => {
    window.history.replaceState(null, '', '/fr/contact');

    expect(usePathname().value).toBe('/contact');
  });

  it('removes the base path before the locale', () => {
    mockConfig.routing.basePath = '/app';

    try {
      window.history.replaceState(null, '', '/app/fr/contact');
      expect(usePathname().value).toBe('/contact');

      window.history.replaceState(null, '', '/app');
      expect(usePathname().value).toBe('/');
    } finally {
      mockConfig.routing.basePath = '';
    }
  });

  it('with vue-router: removes the base path of the history', async () => {
    mockConfig.routing.basePath = '/docs';

    try {
      const serverApp = createSSRApp(Pathname);
      installFakeRouter(serverApp, '/fr/about', '/docs');

      expect(await renderToString(serverApp)).toBe('<p>/about</p>');
    } finally {
      mockConfig.routing.basePath = '';
    }
  });
});
