import { getLocalizedUrl, type LocalesValues } from 'intlayer';
import { serializeLocaleCookies } from 'remix-intlayer';

/** Path and query string of a page, without its locale prefix. */
export type CanonicalLocation = { pathname: string; search: string };

/** Where a locale link goes, and the cookies it stores before going there. */
export type LocaleSwitch = {
  /** The current page in that locale, query string included. */
  href: string;
  /** Locale cookies for `document.cookie`, assigned on click. */
  cookies: string[];
};

/**
 * Link of the current page in another locale, for the locale menus.
 *
 * The click stores the locale cookie before the navigation: the default
 * locale has no prefix, and `intlayer()` would otherwise send `/` back to the
 * locale of the cookie.
 */
export const getLocaleSwitch = (
  { pathname, search }: CanonicalLocation,
  locale: LocalesValues
): LocaleSwitch => ({
  href: getLocalizedUrl(`${pathname}${search}`, locale),
  cookies: serializeLocaleCookies(locale),
});
