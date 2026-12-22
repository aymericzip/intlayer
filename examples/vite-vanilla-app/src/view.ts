import type { LocalesValues } from 'intlayer';
import { renderPage } from './app';
import {
  getNotFoundHead,
  getShowcaseHead,
  type ShowcaseHead,
} from './components/layout/head';
import { renderNotFound } from './components/layout/notFound';
import type { SafeHtml } from './components/ui/html';
import { getPageLocation, isPageUrl } from './router';

/**
 * The view of the current URL: the showcase at a locale URL (`/`, `/fr`…),
 * the 404 page of the locale prefix anywhere else (`/nope`, `/fr/nope`).
 * Shared by the build and the browser.
 */
export const isNotFoundView = (): boolean =>
  !isPageUrl(getPageLocation().pathname);

/** Renders the view of the current URL. */
export const renderView = (): SafeHtml =>
  isNotFoundView() ? renderNotFound() : renderPage();

/** `<head>` of the view of the current URL, in a locale. */
export const getViewHead = (locale: LocalesValues): ShowcaseHead =>
  isNotFoundView() ? getNotFoundHead(locale) : getShowcaseHead(locale);
