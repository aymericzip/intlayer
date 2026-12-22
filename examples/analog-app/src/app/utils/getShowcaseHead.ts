import {
  defaultLocale,
  getHTMLTextDir,
  getIntlayer,
  getLocaleLang,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { SITE_URL } from '../../shared/siteUrl';

/** One `<link rel="alternate" hreflang>` of the page. */
export type AlternateLink = {
  hreflang: string;
  href: string;
};

/** Localized `<head>` data of the showcase page, for one locale. */
export type ShowcaseHead = {
  lang: string;
  dir: string;
  title: string;
  description: string;
  canonicalUrl: string;
  alternates: AlternateLink[];
  openGraphLocale: string;
  openGraphAlternateLocales: string[];
};

/** Absolute URL of the page in the given locale. */
const getPageUrl = (locale: LocalesValues): string =>
  getLocalizedUrl(`${SITE_URL}/`, locale);

/** `en-GB` → `en_GB`, the form Open Graph expects. */
const toOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

/**
 * Title, description, canonical URL, `hreflang` alternates and Open Graph
 * locales of the showcase page in the given locale.
 */
export const getShowcaseHead = (
  locale: LocalesValues = defaultLocale
): ShowcaseHead => {
  const { metadata, hero } = getIntlayer('showcase', locale);

  return {
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
    title: metadata.title,
    description: hero.description,
    canonicalUrl: getPageUrl(locale),
    alternates: [
      ...localeMap(({ locale: alternateLocale }) => ({
        hreflang: alternateLocale,
        href: getPageUrl(alternateLocale),
      })),
      { hreflang: 'x-default', href: getPageUrl(defaultLocale) },
    ],
    openGraphLocale: toOpenGraphLocale(locale),
    openGraphAlternateLocales: localeMap(
      ({ locale: alternateLocale }) => alternateLocale
    )
      .filter((alternateLocale) => alternateLocale !== locale)
      .map(toOpenGraphLocale),
  };
};
