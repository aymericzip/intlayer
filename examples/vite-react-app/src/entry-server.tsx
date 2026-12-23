import {
  getHTMLTextDir,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';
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
 * `dist/404.html`), `/fr/404` (`dist/fr/404.html`) and so on. No route
 * matches them, so the app renders its 404 view.
 */
export const notFoundRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: `${urlPrefix}/404`, locale }));

/** Reads a web stream to the end, as text. */
const readStream = async (stream: ReadableStream<Uint8Array>) =>
  new Response(stream).text();

/** Renders the app at `url`, with the given `<head>`. */
const renderRoute = async (
  url: string,
  locale: LocalesValues,
  headTags: HeadTag[]
): Promise<PrerenderedPage> => {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    // The page is a file, not a stream: keep large Suspense boundaries in place
    // instead of hidden at the end, where only a script moves them back
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  );

  return {
    html: await readStream(prelude),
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
