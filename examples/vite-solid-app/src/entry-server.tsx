import {
  type AssetManifest,
  generateHydrationScript,
  renderToStream,
} from '@solidjs/web';
import {
  getHTMLTextDir,
  getLocaleLang,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { Router } from './Router';
import { getNotFoundHead } from './utils/getNotFoundHead';
import { getShowcaseHead } from './utils/getShowcaseHead';
import { type HeadTag, renderHeadTags } from './utils/headTags';

export { getRobots, getSitemap } from './utils/siteFiles';

export const prerenderedRoutes = localeMap(({ locale, urlPrefix }) => ({
  url: urlPrefix || '/',
  locale,
}));

/**
 * One 404 page per locale: `/404` for the default locale (written to
 * `dist/404.html`), `/fr/404` (`dist/fr/404.html`) and so on. They match the
 * 404 route of their locale.
 */
export const notFoundRoutes = localeMap(({ locale, urlPrefix }) => ({
  url: `${urlPrefix}/404`,
  locale,
}));

/** Renders the app at `url`, with the given `<head>`. */
const renderRoute = async (
  url: string,
  locale: LocalesValues,
  manifest: AssetManifest,
  headTags: HeadTag[]
) => ({
  html: await renderToStream(() => <Router url={url} />, { manifest }),
  head: renderHeadTags(headTags),
  hydrationScript: generateHydrationScript(),
  lang: getLocaleLang(locale),
  dir: getHTMLTextDir(locale),
});

/**
 * Wait for asynchronous dictionaries and Markdown before writing the page.
 * Returns the page HTML, its localized `<head>` tags and its `<html>`
 * attributes.
 */
export const renderPage = (
  url: string,
  locale: LocalesValues,
  manifest: AssetManifest
) => renderRoute(url, locale, manifest, getShowcaseHead(locale));

/** Renders the 404 page of one locale, with its `noindex` head. */
export const renderNotFoundPage = (
  url: string,
  locale: LocalesValues,
  manifest: AssetManifest
) => renderRoute(url, locale, manifest, getNotFoundHead(locale));
