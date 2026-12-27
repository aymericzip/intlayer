/**
 * Tiny dependency-free HTML extraction helpers.
 *
 * The hosted backend audit relies on Cheerio + a real browser, but the CLI scan
 * must stay dependency-light. These helpers cover the handful of head/anchor
 * signals the score needs. Tags are found by the linear scanner of
 * `scanTags.ts` (the document is remote, so no backtracking tag regex). They
 * are intentionally forgiving: when a tag can't be parsed it is simply skipped
 * rather than throwing.
 */

import { decodeEntities } from './decodeEntities';
import {
  findElements,
  findOpeningTags,
  replaceComments,
  replaceElements,
  replaceTags,
} from './scanTags';

/** Compute the UTF-8 byte length of a string in both Node and browser builds. */
export const byteLength = (text: string): number =>
  typeof Buffer !== 'undefined'
    ? Buffer.byteLength(text, 'utf-8')
    : new TextEncoder().encode(text).length;

/** Read an attribute value off a single tag's attribute string. */
const readAttribute = (
  attributes: string,
  attributeName: string
): string | undefined => {
  const match = attributes.match(
    new RegExp(`${attributeName}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
  );
  if (!match) return undefined;
  const value = match[2] ?? match[3] ?? match[4];
  return value === undefined ? undefined : decodeEntities(value);
};

/** Every `<meta>` tag as written. */
const findMetaTags = (html: string): string[] =>
  findOpeningTags(html, 'meta').map(({ source }) => source);

/** Every `<link>` tag as written. */
const findLinkTags = (html: string): string[] =>
  findOpeningTags(html, 'link').map(({ source }) => source);

/** Extract the `lang` attribute of the `<html>` element, if present. */
export const extractHtmlLang = (html: string): string | undefined => {
  const htmlTag = findOpeningTags(html, 'html')[0];
  return htmlTag?.attributes
    ? readAttribute(htmlTag.attributes, 'lang')
    : undefined;
};

/** Extract the `dir` attribute of the `<html>` element, if present. */
export const extractHtmlDir = (html: string): string | undefined => {
  const htmlTag = findOpeningTags(html, 'html')[0];
  return htmlTag?.attributes
    ? readAttribute(htmlTag.attributes, 'dir')
    : undefined;
};

/** Extract the `href` of the `<base>` element, if present. */
export const extractBaseHref = (html: string): string | undefined => {
  const baseTag = findOpeningTags(html, 'base')[0];
  return baseTag ? readAttribute(baseTag.attributes, 'href') : undefined;
};

/** Extract the document `<title>` text. */
export const extractTitle = (html: string): string => {
  const titleElement = findElements(html, 'title')[0];
  return titleElement ? decodeEntities(titleElement.content.trim()) : '';
};

/** Extract the `<meta name="description">` content. */
export const extractMetaDescription = (html: string): string => {
  const metas = findMetaTags(html);
  for (const meta of metas) {
    if (/name\s*=\s*("|')?description\1?/i.test(meta)) {
      return readAttribute(meta, 'content') ?? '';
    }
  }
  return '';
};

/**
 * Extract the indexing directives of the `robots` and `googlebot` meta tags,
 * in lower case (`noindex`, `nofollow`, `none`…).
 */
export const extractRobotsDirectives = (html: string): string[] =>
  findMetaTags(html).flatMap((meta) =>
    /^(?:robots|googlebot)$/i.test(readAttribute(meta, 'name')?.trim() ?? '')
      ? (readAttribute(meta, 'content') ?? '')
          .toLowerCase()
          .split(',')
          .map((directive) => directive.trim())
          .filter(Boolean)
      : []
  );

/** Extract the `<meta property="og:image">` content. */
export const extractOgImage = (html: string): string | undefined => {
  const metas = findMetaTags(html);
  for (const meta of metas) {
    if (/property\s*=\s*("|')?og:image\1?[\s>/]/i.test(meta)) {
      return readAttribute(meta, 'content');
    }
  }
  return undefined;
};

/** Extract the `<meta property="og:locale">` content. */
export const extractOgLocale = (html: string): string | undefined => {
  const metas = findMetaTags(html);
  for (const meta of metas) {
    if (/property\s*=\s*("|')?og:locale\1?[\s>/]/i.test(meta)) {
      return readAttribute(meta, 'content');
    }
  }
  return undefined;
};

/** Extract every `<meta property="og:locale:alternate">` content. */
export const extractOgLocaleAlternates = (html: string): string[] => {
  const metas = findMetaTags(html);
  return metas.flatMap((meta) => {
    if (!/property\s*=\s*("|')?og:locale:alternate\1?[\s>/]/i.test(meta)) {
      return [];
    }
    const content = readAttribute(meta, 'content');
    return content ? [content] : [];
  });
};

/** Extract the `href` of the `<link rel="canonical">` element, if present. */
export const extractCanonicalHref = (html: string): string | undefined => {
  const links = findLinkTags(html);
  const canonicalLink = links.find((link) =>
    /rel\s*=\s*("|')?canonical\1?/i.test(link)
  );
  return canonicalLink
    ? (readAttribute(canonicalLink, 'href') ?? '')
    : undefined;
};

/** Whether a `<link rel="canonical">` element is present. */
export const hasCanonical = (html: string): boolean =>
  extractCanonicalHref(html) !== undefined;

/** A parsed `<link rel="alternate" hreflang>` element. */
export type HreflangLink = { hreflang: string; href: string };

/** Extract every `<link rel="alternate" hreflang="…" href="…">` element. */
export const extractHreflangs = (html: string): HreflangLink[] => {
  const links = findLinkTags(html);
  const result: HreflangLink[] = [];
  for (const link of links) {
    if (!/rel\s*=\s*("|')?alternate\1?/i.test(link)) continue;
    const hreflang = readAttribute(link, 'hreflang');
    const href = readAttribute(link, 'href');
    if (hreflang && href) result.push({ hreflang, href });
  }
  return result;
};

/**
 * Extract every eagerly-loaded script URL: `<script src>`,
 * `<link rel="modulepreload">` and `<link rel="preload" as="script">`.
 *
 * @param html - The raw HTML document.
 * @param baseUrl - Base URL used to resolve relative script URLs.
 * @returns Absolute, de-duplicated script URLs.
 */
export const extractScriptUrls = (html: string, baseUrl: string): string[] => {
  const urls = new Set<string>();

  const add = (raw: string | undefined) => {
    if (!raw) return;
    try {
      urls.add(new URL(raw, baseUrl).href);
    } catch {
      /* ignore malformed URLs */
    }
  };

  for (const script of findOpeningTags(html, 'script').map(
    ({ source }) => source
  )) {
    add(readAttribute(script, 'src'));
  }

  for (const link of findLinkTags(html)) {
    const rel = readAttribute(link, 'rel')?.toLowerCase();
    const as = readAttribute(link, 'as')?.toLowerCase();
    if (rel === 'modulepreload' || (rel === 'preload' && as === 'script')) {
      add(readAttribute(link, 'href'));
    }
  }

  return Array.from(urls);
};

/** A parsed `<a href>` anchor. */
export type Anchor = {
  href: string;
  text: string;
  /** `hreflang` attribute, set on language-switcher links. */
  hreflang?: string;
};

/** Extract every `<a href="…">text</a>` anchor from the document. */
export const extractAnchors = (html: string): Anchor[] =>
  findElements(html, 'a').flatMap(({ attributes, content }) => {
    const href = readAttribute(attributes, 'href');
    if (!href) return [];

    const text = replaceTags(content, ' ').replace(/\s+/g, ' ').trim();
    return [{ href, text, hreflang: readAttribute(attributes, 'hreflang') }];
  });

/**
 * Extract every resource URL referenced by the document (`<script src>`,
 * `<link href>`, `<iframe src>`), used to fingerprint third-party services.
 *
 * @param html - The raw HTML document.
 * @param baseUrl - Base URL used to resolve relative URLs.
 * @returns Absolute, de-duplicated URLs.
 */
export const extractResourceUrls = (
  html: string,
  baseUrl: string
): string[] => {
  const urls = new Set<string>();
  for (const { source, attributes } of findOpeningTags(
    html,
    'script|link|iframe'
  )) {
    const attributeName = /^<link/i.test(source) ? 'href' : 'src';
    const rawUrl = readAttribute(attributes, attributeName);
    if (rawUrl) {
      try {
        urls.add(new URL(rawUrl, baseUrl).href);
      } catch {
        /* ignore malformed URLs */
      }
    }
  }
  return Array.from(urls);
};

/**
 * Extract visible text snippets from an HTML document (scripts, styles and
 * tags stripped). Used to approximate the rendered content size without a DOM.
 */
export const extractVisibleTextStrings = (html: string): string[] => {
  const withoutNonVisible = replaceComments(
    replaceElements(
      replaceElements(replaceElements(html, 'script', ' '), 'style', ' '),
      'noscript',
      ' '
    ),
    ' '
  );

  return replaceTags(withoutNonVisible, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 1);
};
