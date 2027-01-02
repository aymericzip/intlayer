import { getLocalizedUrl, type LocalesValues } from 'intlayer';
import { SITE_URL } from './siteUrl';

/** Absolute URL of the page in a locale: `/` → `https://site/fr`. */
export const getPageUrl = (locale: LocalesValues, pathname = '/'): string =>
  getLocalizedUrl(`${SITE_URL}${pathname}`, locale);
