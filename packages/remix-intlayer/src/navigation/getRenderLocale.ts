import {
  getExplicitUrlLocale,
  getGlobalLocale,
  type LocaleGetter,
} from '@intlayer/core/localization';

/**
 * Locale the links of a render are localized for: on the server, the locale
 * of the request (resolved by the `intlayer()` middleware); in the browser,
 * the one the page URL carries, else the stored one.
 */
export const getRenderLocale: LocaleGetter = () =>
  (typeof window === 'undefined'
    ? undefined
    : getExplicitUrlLocale(window.location.href)) ?? getGlobalLocale();
