import { generateSitemap, type LocalesValues, localeMap } from 'intlayer';
import { getIntlayerClient, installIntlayer } from 'vanilla-intlayer';
import { renderHead } from './components/layout/head';
import { loadCompatDemo } from './features/compat/lazyCompatDemo';
import { setPrerenderedUrl } from './router';
import { SITE_URL } from './siteUrl';
import { getViewHead, renderView } from './view';

/** HTML of one pre-rendered page, its `<head>` tags and its `<html>` attributes. */
export type PrerenderedPage = {
  html: string;
  head: string;
  lang: string;
  dir: 'ltr' | 'rtl' | 'auto';
};

/** One page per locale: `/` for the default locale, `/fr`, `/he-IL`… */
export const prerenderedRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: urlPrefix || '/', locale }));

/**
 * One 404 page per locale: `/404` for the default locale (written to
 * `dist/404.html`), `/fr/404` (`dist/fr/404.html`) and so on. They are no
 * locale URL, so they render the 404 view.
 */
export const notFoundRoutes: { url: string; locale: LocalesValues }[] =
  localeMap(({ locale, urlPrefix }) => ({ url: `${urlPrefix}/404`, locale }));

/** Time without a new notification after which the content has settled. */
const SETTLE_DELAY_MS = 100;
/** Longest wait for the dictionaries of a page. */
const SETTLE_TIMEOUT_MS = 10_000;

/**
 * Waits until the client stops notifying: a dynamic or fetch dictionary
 * notifies once its locale has loaded.
 */
const waitForNotifications = (): Promise<boolean> =>
  new Promise((resolve) => {
    let hasNotified = false;
    let settleTimer = setTimeout(() => finish(), SETTLE_DELAY_MS);
    const timeoutTimer = setTimeout(() => finish(), SETTLE_TIMEOUT_MS);
    const unsubscribe = getIntlayerClient().subscribe(() => {
      hasNotified = true;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => finish(), SETTLE_DELAY_MS);
    });

    const finish = (): void => {
      clearTimeout(settleTimer);
      clearTimeout(timeoutTimer);
      unsubscribe();
      resolve(hasNotified);
    };
  });

/**
 * Renders the page of one locale at build time, with the same functions as
 * the browser. The first render starts loading the dynamic dictionaries; the
 * page renders again until they have all loaded, so every section, inactive
 * tab and Code tab is in the HTML for crawlers and AI agents. A 404 URL
 * renders the 404 view, with its `noindex` head.
 */
export const renderPrerenderedPage = async (
  url: string,
  locale: LocalesValues
): Promise<PrerenderedPage> => {
  installIntlayer({ locale });
  // The compat card loads on demand in the browser: the HTML holds it
  await loadCompatDemo();
  setPrerenderedUrl(url);

  let page = renderView();

  while (await waitForNotifications()) page = renderView();

  const head = getViewHead(locale);

  return {
    html: page.__html,
    head: renderHead(head).__html,
    lang: head.lang,
    dir: head.dir,
  };
};

/** `sitemap.xml`: one URL per locale, with its alternates and `x-default`. */
export const getSitemap = (): string =>
  generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
    siteUrl: SITE_URL,
    // One entry per locale URL, each listing its alternates
    entryPerLocale: true,
  });

/** `robots.txt`, with the absolute URL of the sitemap. */
export const getRobots = (): string =>
  `User-agent: *\nDisallow:\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
