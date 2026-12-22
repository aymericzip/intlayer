import { type LocalesValues, localeMap } from 'intlayer';
import { createApp, createSSRApp } from 'vue';
import { createIntlayerClient, intlayer } from 'vue-intlayer';
import { intlayerMarkdown } from 'vue-intlayer/markdown';
import {
  createRouter,
  type RouterHistory,
  type RouteRecordRaw,
} from 'vue-router';
import App from './App.vue';
import NotFound from './components/layout/NotFound.vue';
import { Callout } from './components/markdown/Callout';
import Root from './Root.vue';

declare module 'vue-router' {
  interface RouteMeta {
    /** Locale of the page, read by the navigation guard. */
    locale?: LocalesValues;
    /** The 404 page: no page has this path. */
    notFound?: boolean;
  }
}

/**
 * Two routes per locale, built with `localeMap`: the page at its prefix (`/`
 * for English, the default locale, `/fr`, `/es`…) and a catch-all for any
 * other path under it (`/nope`, `/fr/nope`), the 404 page of that locale.
 * The router ranks `/fr/:pathMatch(.*)*` above `/:pathMatch(.*)*`.
 */
const routes: RouteRecordRaw[] = localeMap(({ locale, urlPrefix }) => [
  { path: urlPrefix || '/', component: App, meta: { locale } },
  {
    path: `${urlPrefix}/:pathMatch(.*)*`,
    component: NotFound,
    meta: { locale, notFound: true },
  },
]).flat();

/**
 * Creates the app, its router and the Intlayer plugins. Called by the browser
 * (`createWebHistory`) and by the pre-render (`createMemoryHistory`).
 * `shouldHydrate` reuses the pre-rendered HTML instead of rendering again.
 */
export const createShowcaseApp = (
  history: RouterHistory,
  shouldHydrate = true
) => {
  const app = shouldHydrate ? createSSRApp(Root) : createApp(Root);
  const router = createRouter({ history, routes });

  // The Intlayer client is a singleton: each navigation sets its locale, so
  // the 19 pages pre-rendered in one process each get theirs
  router.beforeEach((to) => {
    if (to.meta.locale) createIntlayerClient().setLocale(to.meta.locale);
  });

  app.use(router);
  app.use(intlayer);
  // Components available to every Markdown node of the app (MDX)
  app.use(intlayerMarkdown, { components: { Callout } });

  return { app, router };
};
