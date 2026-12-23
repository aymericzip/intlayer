import {
  getHTMLTextDir,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { render } from 'svelte/server';
import Router from './Router.svelte';

export { getRobots, getSitemap } from './utils/seoFiles';

export const prerenderedRoutes = localeMap(({ locale, urlPrefix }) => ({
  url: urlPrefix || '/',
  locale,
}));

/**
 * One 404 page per locale: `/404` for the default locale (written to
 * `dist/404.html`), `/fr/404` (`dist/fr/404.html`) and so on. No page has
 * these paths, so the router renders its 404 page.
 */
export const notFoundRoutes = localeMap(({ locale, urlPrefix }) => ({
  url: `${urlPrefix}/404`,
  locale,
}));

/** Render the same route and locale as the client before hydration: the page or the 404. */
export const renderPage = async (url: string, locale: LocalesValues) => {
  const { head, body } = await render(Router, { props: { pathname: url } });
  return {
    head,
    html: body,
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
  };
};
