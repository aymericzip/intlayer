import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleLang,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { useIntlayer } from 'vanilla-intlayer';
import { SITE_URL } from '../../siteUrl';
import { html, type SafeHtml } from '../ui/html';

/** A `<meta>` or `<link>` of the head, with its attributes. */
type HeadTag = {
  tagName: 'meta' | 'link';
  attributes: Record<string, string>;
};

/** Localized `<head>` of a page, and the attributes of its `<html>`. */
export type ShowcaseHead = {
  title: string;
  lang: string;
  dir: 'ltr' | 'rtl' | 'auto';
  tags: HeadTag[];
};

/** Locale as Open Graph writes it: `en-GB` → `en_GB`. */
export const getOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

/** Absolute URL of the page in a locale: `https://…/fr`. */
const getPageUrl = (locale: LocalesValues): string =>
  getLocalizedUrl(`${SITE_URL}/`, locale);

const meta = (attributes: Record<string, string>): HeadTag => ({
  tagName: 'meta',
  attributes,
});

const link = (attributes: Record<string, string>): HeadTag => ({
  tagName: 'link',
  attributes,
});

/**
 * Head of the showcase in a locale: title, description, canonical URL, one
 * `hreflang` link per locale plus `x-default`, Open Graph and Twitter card.
 * `hreflang` and `og:locale` use the locale itself (`en-GB`), not its language.
 */
export const getShowcaseHead = (locale: LocalesValues): ShowcaseHead => {
  const { metadata, hero } = useIntlayer('showcase', locale);
  const title = metadata.title.value;
  const description = hero.description.value;

  return {
    title,
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
    tags: [
      meta({ name: 'description', content: description }),
      link({ rel: 'canonical', href: getPageUrl(locale) }),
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
      meta({ property: 'og:url', content: getPageUrl(locale) }),
      meta({ property: 'og:locale', content: getOpenGraphLocale(locale) }),
      ...localeMap(({ locale: alternateLocale }) => alternateLocale)
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) =>
          meta({
            property: 'og:locale:alternate',
            content: getOpenGraphLocale(alternateLocale),
          })
        ),
      meta({ name: 'twitter:card', content: 'summary' }),
    ],
  };
};

/**
 * Head of the 404 page in a locale: localized title and description, and
 * `noindex`. No canonical, `hreflang` or Open Graph: a missing page has no
 * URL to share.
 */
export const getNotFoundHead = (locale: LocalesValues): ShowcaseHead => {
  const { title, description } = useIntlayer('not-found', locale);
  const { metadata } = useIntlayer('showcase', locale);

  return {
    title: `${title.value} · ${metadata.title.value}`,
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
    tags: [
      meta({ name: 'description', content: description.value }),
      meta({ name: 'robots', content: 'noindex' }),
    ],
  };
};

/** The tags of the head; `data-head` lets the browser replace them. */
const renderHeadTags = (tags: readonly HeadTag[]): SafeHtml =>
  html`${tags.map(
    ({ tagName, attributes }) =>
      html`<${tagName}
        data-head${Object.entries(attributes).map(
          ([name, value]) => html` ${name}="${value}"`
        )}
      /> `
  )}`;

/** The `<title>` and the tags, for the pre-rendered page. */
export const renderHead = (head: ShowcaseHead): SafeHtml =>
  html`<title>${head.title}</title> ${renderHeadTags(head.tags)}`;

/**
 * Applies the head of a locale in the browser: after a locale switch, and in
 * dev, where the page is not pre-rendered. Same tags as the build, so
 * crawlers running JavaScript read the same head.
 */
export const applyHead = (head: ShowcaseHead): void => {
  document.title = head.title;
  document.documentElement.lang = head.lang;
  document.documentElement.dir = head.dir;

  for (const tag of document.head.querySelectorAll('[data-head]')) tag.remove();

  document.head.insertAdjacentHTML(
    'beforeend',
    renderHeadTags(head.tags).__html
  );
};
