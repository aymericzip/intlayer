import {
  defaultLocale,
  getLocaleFromPath,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import {
  isServer,
  type ReactiveController,
  type ReactiveControllerHost,
} from 'lit';
import {
  getIntlayerClient,
  type LocaleController,
  setLocaleInStorage,
  useLocale,
} from 'lit-intlayer';

/** The parts of the URL the page reads. */
export type PageLocation = {
  pathname: string;
  search: string;
  hash: string;
};

/** Fired by {@link navigate}: `popstate` only fires on back and forward. */
const LOCATION_CHANGE_EVENT = 'showcase:location-change';

/** URL of the page being pre-rendered, in place of `window.location`. */
let serverLocation: PageLocation = { pathname: '/', search: '', hash: '' };

/** Sets the URL the pre-render reads, before rendering a page. */
export const setServerLocation = (url: string): void => {
  const { pathname, search, hash } = new URL(url, 'http://localhost');

  serverLocation = { pathname, search, hash };
};

/** Current URL: `window.location` in the browser, the rendered URL on the server. */
export const getPageLocation = (): PageLocation =>
  isServer
    ? serverLocation
    : {
        pathname: window.location.pathname,
        search: window.location.search,
        hash: window.location.hash,
      };

/**
 * Locale of the URL: `/` is English (the default locale has no prefix),
 * `/fr` French, `/he-IL` Hebrew…
 */
export const getLocaleOfPage = (): LocalesValues =>
  getLocaleFromPath(getPageLocation().pathname) ?? defaultLocale;

/** URL of the page of each locale: `/`, `/fr`, `/he-IL`… */
const PAGE_URLS = localeMap(({ urlPrefix }) => urlPrefix || '/');

/**
 * Whether a path is the page of a locale (`/fr`, `/fr/`); any other path is
 * the 404 page of its locale prefix (`/fr/nope`).
 */
export const isPageUrl = (pathname: string): boolean =>
  PAGE_URLS.includes(pathname.replace(/(\/index)?\.html$|\/$/, '') || '/');

/** Moves to `url` without reloading the page, keeping the scroll position. */
export const navigate = (url: string): void => {
  window.history.pushState(window.history.state, '', url);
  window.dispatchEvent(new Event(LOCATION_CHANGE_EVENT));
};

/** Re-renders its host when the URL changes: a navigation, back or forward. */
export class LocationController implements ReactiveController {
  private readonly host: ReactiveControllerHost;

  /** The URL, as of the last change. */
  location: PageLocation = getPageLocation();

  constructor(host: ReactiveControllerHost) {
    this.host = host;
    host.addController(this);
  }

  private readonly updateLocation = (): void => {
    this.location = getPageLocation();
    this.host.requestUpdate();
  };

  hostConnected(): void {
    this.location = getPageLocation();
    window.addEventListener('popstate', this.updateLocation);
    window.addEventListener(LOCATION_CHANGE_EVENT, this.updateLocation);
  }

  hostDisconnected(): void {
    window.removeEventListener('popstate', this.updateLocation);
    window.removeEventListener(LOCATION_CHANGE_EVENT, this.updateLocation);
  }
}

/**
 * Follows the locale of the URL on back and forward: the history entries of
 * a locale switch each hold their locale.
 */
export class LocaleRouteController implements ReactiveController {
  constructor(host: ReactiveControllerHost) {
    host.addController(this);
  }

  private readonly applyLocaleOfPage = (): void => {
    const client = getIntlayerClient();
    const locale = getLocaleOfPage();

    if (locale === client.locale) return;

    setLocaleInStorage(locale, client.isCookieEnabled);
    client.setLocale(locale);
  };

  hostConnected(): void {
    window.addEventListener('popstate', this.applyLocaleOfPage);
  }

  hostDisconnected(): void {
    window.removeEventListener('popstate', this.applyLocaleOfPage);
  }
}

/**
 * `useLocale` whose `setLocale` also moves to the localized URL of the current
 * page, with its query and its hash.
 */
export const useLocaleSwitch = (
  host: ReactiveControllerHost
): LocaleController =>
  useLocale(host, {
    onLocaleChange: (locale) => {
      const { pathname, search, hash } = getPageLocation();

      navigate(getLocalizedUrl(`${pathname}${search}${hash}`, locale));
    },
  });
