import {
  defaultLocale,
  getHTMLTextDir,
  getIntlayer,
  getLocaleLang,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { SITE_URL } from './siteUrl';

/** A `<meta>` or `<link>` of the head, as its tag name and attributes. */
export type HeadTag = {
  tagName: 'meta' | 'link';
  attributes: Record<string, string>;
};

/** Localized `<head>` of the showcase page, for one locale. */
export type ShowcaseHead = {
  /** `lang` attribute of `<html>`. */
  lang: string;
  /** `dir` attribute of `<html>`. */
  dir: 'ltr' | 'rtl' | 'auto';
  title: string;
  tags: HeadTag[];
};

/** Absolute URL of the page in the given locale. */
const getPageUrl = (locale: LocalesValues): string =>
  getLocalizedUrl(`${SITE_URL}/`, locale);

/** `en-GB` → `en_GB`, the form Open Graph expects. */
const toOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

const meta = (attributes: Record<string, string>): HeadTag => ({
  tagName: 'meta',
  attributes,
});

const link = (attributes: Record<string, string>): HeadTag => ({
  tagName: 'link',
  attributes,
});

/**
 * Title, description, canonical URL, `hreflang` alternates, Open Graph and
 * Twitter card of the showcase page in the given locale. The pre-render
 * writes these tags, and `applyHead` writes the same ones on a locale switch.
 *
 * `hreflang` and `og:locale` take the locale itself (`en-GB`), not its
 * language (`en`), so each locale keeps its own entry.
 */
export const getShowcaseHead = (
  locale: LocalesValues = defaultLocale
): ShowcaseHead => {
  const { metadata, hero } = getIntlayer('showcase', locale);
  const title = metadata.title;
  const description = hero.description;
  const canonicalUrl = getPageUrl(locale);
  const otherLocales = localeMap(
    ({ locale: alternateLocale }) => alternateLocale
  ).filter((alternateLocale) => alternateLocale !== locale);

  return {
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
    title,
    tags: [
      meta({ name: 'description', content: description }),
      link({ rel: 'canonical', href: canonicalUrl }),
      ...localeMap(({ locale: alternateLocale }) =>
        link({
          rel: 'alternate',
          hreflang: alternateLocale,
          href: getPageUrl(alternateLocale),
        })
      ),
      link({
        rel: 'alternate',
        hreflang: 'x-default',
        href: getPageUrl(defaultLocale),
      }),
      meta({ property: 'og:type', content: 'website' }),
      meta({ property: 'og:site_name', content: 'Intlayer' }),
      meta({ property: 'og:title', content: title }),
      meta({ property: 'og:description', content: description }),
      meta({ property: 'og:url', content: canonicalUrl }),
      meta({ property: 'og:locale', content: toOpenGraphLocale(locale) }),
      ...otherLocales.map((alternateLocale) =>
        meta({
          property: 'og:locale:alternate',
          content: toOpenGraphLocale(alternateLocale),
        })
      ),
      meta({ name: 'twitter:card', content: 'summary' }),
    ],
  };
};
