import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import type { JSX } from 'solid-js';
import { SITE_URL } from './siteUrl';

/** Localized `<head>` of a page, as `@solidjs/meta` renders it. */
export type PageHead = {
  title: string;
  meta: JSX.MetaHTMLAttributes<HTMLMetaElement>[];
  links: JSX.LinkHTMLAttributes<HTMLLinkElement>[];
};

/** Locale as Open Graph writes it: `en-GB` → `en_GB`. */
export const getOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

/** Absolute URL of the home page in `locale`. */
const getPageUrl = (locale: LocalesValues): string =>
  getLocalizedUrl(`${SITE_URL}/`, locale);

/**
 * Localized `<head>` of the showcase: title, description, canonical URL, one
 * `hreflang` link per locale (from the locale, never `getLocaleLang`: `en` and
 * `en-GB` need their own), Open Graph and Twitter card.
 */
export const getShowcaseHead = (locale: LocalesValues): PageHead => {
  const { metadata, hero } = getIntlayer('showcase', locale);
  const otherLocales = localeMap(
    ({ locale: alternateLocale }) => alternateLocale
  ).filter((alternateLocale) => alternateLocale !== locale);

  return {
    title: metadata.title,
    meta: [
      { name: 'description', content: hero.description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Intlayer' },
      { property: 'og:title', content: metadata.title },
      { property: 'og:description', content: hero.description },
      { property: 'og:url', content: getPageUrl(locale) },
      { property: 'og:locale', content: getOpenGraphLocale(locale) },
      ...otherLocales.map((alternateLocale) => ({
        property: 'og:locale:alternate',
        content: getOpenGraphLocale(alternateLocale),
      })),
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [
      { rel: 'canonical', href: getPageUrl(locale) },
      ...localeMap(({ locale: alternateLocale }) => ({
        rel: 'alternate',
        hreflang: alternateLocale,
        href: getPageUrl(alternateLocale),
      })),
      {
        rel: 'alternate',
        hreflang: 'x-default',
        href: getPageUrl(defaultLocale),
      },
    ],
  };
};
