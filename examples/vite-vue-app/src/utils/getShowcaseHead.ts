import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import type { HeadTag } from './headTags';
import { SITE_URL } from './siteUrl';

/** Absolute URL of the page in a locale. */
const getPageUrl = (locale: LocalesValues): string =>
  getLocalizedUrl(`${SITE_URL}/`, locale);

/** Open Graph locale form: `en-GB` becomes `en_GB`. */
const toOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

/**
 * Localized `<head>` of the showcase, shared by the pre-render and the client:
 * title, description, canonical URL, one `hreflang` link per locale plus
 * `x-default`, Open Graph and Twitter card.
 */
export const getShowcaseHead = (locale: LocalesValues): HeadTag[] => {
  const { metadata, hero } = getIntlayer('showcase', locale);
  const pageUrl = getPageUrl(locale);

  return [
    { tag: 'title', text: metadata.title },
    {
      tag: 'meta',
      attributes: { name: 'description', content: hero.description },
    },
    { tag: 'link', attributes: { rel: 'canonical', href: pageUrl } },
    ...localeMap(({ locale: alternateLocale }): HeadTag => ({
      tag: 'link',
      attributes: {
        rel: 'alternate',
        hreflang: alternateLocale,
        href: getPageUrl(alternateLocale),
      },
    })),
    {
      tag: 'link',
      attributes: {
        rel: 'alternate',
        hreflang: 'x-default',
        href: getPageUrl(defaultLocale),
      },
    },
    { tag: 'meta', attributes: { property: 'og:type', content: 'website' } },
    {
      tag: 'meta',
      attributes: { property: 'og:site_name', content: 'Intlayer' },
    },
    {
      tag: 'meta',
      attributes: { property: 'og:title', content: metadata.title },
    },
    {
      tag: 'meta',
      attributes: { property: 'og:description', content: hero.description },
    },
    { tag: 'meta', attributes: { property: 'og:url', content: pageUrl } },
    {
      tag: 'meta',
      attributes: { property: 'og:locale', content: toOpenGraphLocale(locale) },
    },
    ...localeMap(({ locale: alternateLocale }) => alternateLocale)
      .filter((alternateLocale) => alternateLocale !== locale)
      .map((alternateLocale): HeadTag => ({
        tag: 'meta',
        attributes: {
          property: 'og:locale:alternate',
          content: toOpenGraphLocale(alternateLocale),
        },
      })),
    { tag: 'meta', attributes: { name: 'twitter:card', content: 'summary' } },
  ];
};
