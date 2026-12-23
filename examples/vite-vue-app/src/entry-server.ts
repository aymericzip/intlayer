import {
  getHTMLTextDir,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { createMemoryHistory } from 'vue-router';
import { renderToString } from 'vue/server-renderer';
import { createShowcaseApp } from './createApp';
import { getNotFoundHead } from './utils/getNotFoundHead';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { renderHeadTags } from './utils/headTags';

export { getRobots, getSitemap } from './utils/siteFiles';

/** HTML of one pre-rendered page, its `<head>` tags and its `<html>` attributes. */
export type PrerenderedPage = {
  html: string;
  /** Localized title, description, canonical, hreflang and Open Graph tags. */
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
 * catch-all route of their locale.
 */
export const notFoundRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: `${urlPrefix}/404`, locale }));

/**
 * Renders the page of one locale at build time. `renderToString` waits for
 * every async component, so the demos, the inactive tabs and the code of the
 * Code tabs are all in the HTML for crawlers and AI agents. A URL of the
 * catch-all route renders the 404 page, with its `noindex` head.
 */
export const renderPage = async (
  url: string,
  locale: LocalesValues
): Promise<PrerenderedPage> => {
  const { app, router } = createShowcaseApp(createMemoryHistory());

  await router.push(url);
  await router.isReady();

  const getHead = router.currentRoute.value.meta.notFound
    ? getNotFoundHead
    : getShowcaseHead;

  return {
    html: await renderToString(app),
    head: renderHeadTags(getHead(locale)),
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
  };
};
