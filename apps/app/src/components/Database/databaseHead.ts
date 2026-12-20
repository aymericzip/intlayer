import {
  defaultLocale,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';

/**
 * Head of a database page: canonical and alternate URLs, title and
 * description.
 *
 * @param path - Path of the page, without locale.
 * @param locale - Locale of the page.
 * @param metadata - Title and description of the page.
 */
export const getDatabaseHead = (
  path: string,
  locale: LocalesValues | undefined,
  metadata: { title: string; description: string }
) => ({
  links: [
    { rel: 'canonical', href: getLocalizedUrl(path, locale) },
    ...localeMap(({ locale: mapLocale }) => ({
      rel: 'alternate',
      hrefLang: mapLocale,
      href: getLocalizedUrl(path, mapLocale),
    })),
    {
      rel: 'alternate',
      hrefLang: 'x-default',
      href: getLocalizedUrl(path, defaultLocale),
    },
  ],
  meta: [
    { title: metadata.title },
    { name: 'description', content: metadata.description },
  ],
});
