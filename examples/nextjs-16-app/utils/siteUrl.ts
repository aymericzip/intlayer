import { getLocalizedUrl, type LocalesValues } from 'intlayer';

/** Public origin of the site, for the absolute URLs of the SEO metadata. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
).replace(/\/$/, '');

/** Absolute URL of a page in the given locale. */
export const getPageUrl = (locale: LocalesValues, path = '/'): string =>
  getLocalizedUrl(`${SITE_URL}${path}`, locale);

/** `en-GB` → `en_GB`, the form Open Graph expects. */
export const toOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');
