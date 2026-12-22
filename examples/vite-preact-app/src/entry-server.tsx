import {
  getHTMLTextDir,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { LocationProvider } from 'preact-iso';
import prerender, { locationStub } from 'preact-iso/prerender';
import { App } from './app';
import { getNotFoundHead } from './utils/getNotFoundHead';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { type HeadTag, renderHeadTags } from './utils/headTags';

export { getRobots, getSitemap } from './utils/siteFiles';

/** HTML of one pre-rendered page, its `<head>` tags and its `<html>` attributes. */
export type PrerenderedPage = {
  html: string;
  head: string;
  lang: string;
  dir: 'ltr' | 'rtl' | 'auto';
};

/** One page per locale: `/` for the default locale, `/fr` and `/es`. */
export const prerenderedRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: urlPrefix || '/', locale }));

/**
 * One 404 page per locale: `/404` for the default locale (written to
 * `dist/404.html`), `/fr/404` (`dist/fr/404.html`) and so on. They match the
 * 404 route of their locale.
 */
export const notFoundRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: `${urlPrefix}/404`, locale }));

/** Renders the app at `url`, with the given `<head>`. */
const renderRoute = async (
  url: string,
  locale: LocalesValues,
  headTags: HeadTag[]
): Promise<PrerenderedPage> => {
  // The router reads the URL from `location`
  locationStub(url);

  const { html } = await prerender(
    <LocationProvider>
      <App />
    </LocationProvider>
  );

  return {
    html,
    head: renderHeadTags(headTags),
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
  };
};

/**
 * Renders the page of one locale at build time. `prerender` waits for every
 * Suspense boundary, so the lazy demos, the inactive tabs and the code of the
 * Code tabs are all in the HTML for crawlers and AI agents.
 */
export const renderPage = (
  url: string,
  locale: LocalesValues
): Promise<PrerenderedPage> =>
  renderRoute(url, locale, getShowcaseHead(locale));

/** Renders the 404 page of one locale, with its `noindex` head. */
export const renderNotFoundPage = (
  url: string,
  locale: LocalesValues
): Promise<PrerenderedPage> =>
  renderRoute(url, locale, getNotFoundHead(locale));
