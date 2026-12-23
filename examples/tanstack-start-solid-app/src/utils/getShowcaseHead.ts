import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { SITE_URL } from './siteUrl';

/** Locale as Open Graph writes it: `en-GB` → `en_GB`. */
export const getOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

/**
 * Localized `<head>` of the showcase: title, description, canonical URL, one
 * `hreflang` link per locale, Open Graph and Twitter card. The
 * `og:locale:alternate` tags are in `OpenGraphAlternateLocales`: the `head`
 * of a route keeps one tag per `property`.
 */
export const getShowcaseHead = (locale: LocalesValues = defaultLocale) => {
  const { metadata, hero } = getIntlayer('showcase', locale);
  const getUrl = (urlLocale: LocalesValues): string =>
    getLocalizedUrl(`${SITE_URL}/`, urlLocale);

  return {
    meta: [
      { title: metadata.title },
      { name: 'description', content: hero.description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Intlayer' },
      { property: 'og:title', content: metadata.title },
      { property: 'og:description', content: hero.description },
      { property: 'og:url', content: getUrl(locale) },
      { property: 'og:locale', content: getOpenGraphLocale(locale) },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [
      { rel: 'canonical', href: getUrl(locale) },
      ...localeMap(({ locale: alternateLocale }) => ({
        rel: 'alternate',
        hreflang: alternateLocale,
        href: getUrl(alternateLocale),
      })),
      { rel: 'alternate', hreflang: 'x-default', href: getUrl(defaultLocale) },
    ],
  };
};
