import {
  defaultLocale,
  getLocalizedUrl,
  getOgLocale,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import type { MetaDescriptor } from 'react-router';
import { SITE_URL } from './siteUrl';

type PageMetaOptions = {
  title: string;
  description: string;
  locale: LocalesValues;
  /** Path of the page without its locale, such as `/`. */
  path: string;
};

/**
 * Localized `<head>` of a page, for the `meta` export of its route: title,
 * description, canonical URL, one `hreflang` link per locale and Open Graph.
 * The links are here and not in the `links` export, which knows neither the
 * locale nor the loader data. `hreflang` takes the locale (`en-GB`), not the
 * language of `<html lang>`.
 */
export const getPageMeta = ({
  title,
  description,
  locale,
  path,
}: PageMetaOptions): MetaDescriptor[] => {
  const getUrl = (urlLocale: LocalesValues): string =>
    getLocalizedUrl(`${SITE_URL}${path}`, urlLocale);
  const canonicalUrl = getUrl(locale);

  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: canonicalUrl },
    ...localeMap(({ locale: alternateLocale }) => ({
      tagName: 'link' as const,
      rel: 'alternate',
      hrefLang: alternateLocale,
      href: getUrl(alternateLocale),
    })),
    {
      tagName: 'link',
      rel: 'alternate',
      hrefLang: 'x-default',
      href: getUrl(defaultLocale),
    },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Intlayer' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:locale', content: getOgLocale(locale) },
    ...localeMap(({ locale: alternateLocale }) => alternateLocale)
      .filter((alternateLocale) => alternateLocale !== locale)
      .map((alternateLocale) => ({
        property: 'og:locale:alternate',
        content: getOgLocale(alternateLocale),
      })),
    { name: 'twitter:card', content: 'summary' },
  ];
};
