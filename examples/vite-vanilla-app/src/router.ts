import {
  defaultLocale,
  getLocaleFromPath,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { getIntlayerClient, useLocale } from 'vanilla-intlayer';

/**
 * Routing of the showcase: one URL per locale, built with `localeMap` (`/` for
 * English, the default locale without prefix, `/fr`, `/es`…). The build
 * pre-renders each of them; in the browser, a locale switch moves to the
 * localized URL with the History API and renders the page again, without a
 * reload.
 */

/** One page per locale: `/` for the default locale, `/fr`, `/he-IL`… */
export const localeRoutes: { url: string; locale: LocalesValues }[] = localeMap(
  ({ locale, urlPrefix }) => ({ url: urlPrefix || '/', locale })
);

/** `/fr/`, `/fr.html` and `/fr/index.html` are the page `/fr`. */
export const normalizePath = (path: string): string =>
  path.replace(/(\/index)?\.html$|\/$/, '') || '/';

/** Whether a path is the page of a locale; any other path is a 404. */
export const isPageUrl = (pathname: string): boolean =>
  localeRoutes.some(({ url }) => url === normalizePath(pathname));

/** Locale of a URL: `/fr/…` → `fr`, `/` → the default locale. */
export const getUrlLocale = (pathname: string): LocalesValues =>
  getLocaleFromPath(pathname) ?? defaultLocale;

type PageLocation = { pathname: string; search: string; hash: string };

/** Location of the page being pre-rendered, where there is no `window`. */
let prerenderedLocation: PageLocation = { pathname: '/', search: '', hash: '' };

/** Sets the URL of the page the build pre-renders. */
export const setPrerenderedUrl = (url: string): void => {
  prerenderedLocation = { pathname: url, search: '', hash: '' };
};

/** Location of the page: the browser's, or the pre-rendered one at build time. */
export const getPageLocation = (): PageLocation =>
  typeof window === 'undefined' ? prerenderedLocation : window.location;

/**
 * Moves to the localized URL of the current page, query and hash kept, then
 * switches the locale with `setLocale`, which saves the choice (cookie,
 * localStorage) and notifies the page. The URL changes first, so the links
 * rendered for the new locale are built from it.
 */
export const switchLocale = (locale: LocalesValues): void => {
  const { pathname, search, hash } = window.location;

  window.history.pushState(
    null,
    '',
    getLocalizedUrl(`${pathname}${search}${hash}`, locale)
  );
  useLocale().setLocale(locale);
};

/** The back and forward buttons switch to the locale of their URL. */
export const followHistoryLocale = (): void => {
  window.addEventListener('popstate', () => {
    const urlLocale = getUrlLocale(window.location.pathname);

    if (urlLocale !== getIntlayerClient().locale) {
      useLocale().setLocale(urlLocale);
    }
  });
};
