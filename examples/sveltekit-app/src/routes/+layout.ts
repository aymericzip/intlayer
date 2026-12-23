import { defaultLocale, getLocaleFromPath } from 'intlayer';
import type { LayoutLoad } from './$types';

/**
 * Locale of the URL prefix. Read from the URL rather than the `locale` param:
 * the 404 page of `/fr/nope` matches no route, and still answers in French.
 */
export const load: LayoutLoad = ({ url }) => ({
  locale: getLocaleFromPath(url.pathname) ?? defaultLocale,
});
