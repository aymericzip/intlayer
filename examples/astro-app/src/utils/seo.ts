import { getLocalizedUrl, type LocalesValues } from 'intlayer';
import { SITE_URL } from './siteUrl';

/** Absolute URL of the page in a locale: `/` → `https://site/fr`. */
export const getPageUrl = (locale: LocalesValues, pathname = '/'): string =>
  getLocalizedUrl(`${SITE_URL}${pathname}`, locale);

/**
 * Open Graph locale: the locale itself, not its HTML language, so `en-GB`
 * stays distinct from `en`. `en-GB` becomes `en_GB`.
 */
export const toOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');
