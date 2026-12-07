import type { DocMetadata } from '@intlayer/docs';
import {
  getIntlayer,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';

export const escapeRegExp = (str: string): string =>
  str.replace(/[.*+?^${}[\]\\]/g, '\\$&'); // Escapes characters with special meaning in RegExp.

export const formatRegExp = (str: string): RegExp =>
  new RegExp(escapeRegExp(str), 'g'); // Escapes characters with special meaning in RegExp.

/**
 * The URL must end there, else `intlayer_with_astro` would rewrite the
 * beginning of `intlayer_with_astro_react.md`.
 */
const URL_END_PATTERN = String.raw`(?![\w+\-/]|\.\w)`;

/** Stands for the locale segment of a GitHub URL, which may be any locale. */
const LOCALE_PLACEHOLDER = '{locale}';

/** A compiled rewrite of every GitHub documentation URL of one page locale. */
type UrlReplacer = {
  /** Matches any known GitHub URL, whatever its locale segment. */
  pattern: RegExp;
  /** Route of each GitHub URL, keyed by {@link UrlReplacer.toUrlKey}. */
  targetByUrlKey: Map<string, string>;
  /** Swaps the first locale segment of a URL for {@link LOCALE_PLACEHOLDER}. */
  toUrlKey: (url: string) => string;
  /** Blog metadata the replacer was built from, to detect a stale cache. */
  blogMetadata: DocMetadata[];
};

/**
 * Replacers by doc metadata, then by page locale. `getIntlayer` returns the
 * same metadata array until the dictionaries change, so a rebuilt dictionary
 * (dev server) yields a fresh array and therefore a fresh replacer.
 */
const urlReplacerCache = new WeakMap<
  DocMetadata[],
  Map<LocalesValues | undefined, UrlReplacer>
>();

/** Longest prefix shared by every string of the list. */
const getCommonPrefix = (values: string[]): string => {
  let prefix = values[0] ?? '';

  for (const value of values) {
    while (!value.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
    }
  }

  return prefix;
};

/**
 * Compiles every GitHub URL of the documentation and the blog into a single
 * regular expression, so a document is rewritten in one pass instead of one
 * pass per known URL.
 *
 * @param docMetadata - Documentation metadata of the page locale.
 * @param blogMetadata - Blog metadata of the page locale.
 * @param pageLocale - Locale the routes are localized to.
 * @returns The compiled replacer.
 */
const buildUrlReplacer = (
  docMetadata: DocMetadata[],
  blogMetadata: DocMetadata[],
  pageLocale?: LocalesValues
): UrlReplacer => {
  // en|fr|ru|ja|it|hi
  const localePattern = localeMap(({ locale }) => locale).join('|');
  const localeSegmentPattern = new RegExp(`/(${localePattern})/`);

  const toUrlKey = (url: string): string =>
    url.replace(localeSegmentPattern, `/${LOCALE_PLACEHOLDER}/`);

  const targetByUrlKey = new Map<string, string>();

  for (const meta of [...docMetadata, ...blogMetadata]) {
    const localizedUrl = getLocalizedUrl(meta.relativeUrl, pageLocale);
    const githubUrls = meta.githubUrl.endsWith('.md')
      ? [meta.githubUrl, meta.githubUrl.replace(/\.md$/, '')]
      : [meta.githubUrl];

    for (const githubUrl of githubUrls) {
      const urlKey = toUrlKey(githubUrl);

      // The first entry wins, as it did when each URL was replaced in turn.
      if (!targetByUrlKey.has(urlKey)) {
        targetByUrlKey.set(urlKey, localizedUrl);
      }
    }
  }

  const urlKeys = [...targetByUrlKey.keys()];
  const commonPrefix = getCommonPrefix(urlKeys);
  const placeholderIndex = commonPrefix.indexOf(LOCALE_PLACEHOLDER);
  // Factoring the shared prefix out keeps the alternation off the hot path:
  // a position that does not start a GitHub URL fails on the prefix alone.
  const sharedPrefix =
    placeholderIndex === -1
      ? commonPrefix
      : commonPrefix.slice(0, placeholderIndex);

  const urlAlternatives = urlKeys.map((urlKey) =>
    escapeRegExp(urlKey.slice(sharedPrefix.length)).replace(
      escapeRegExp(LOCALE_PLACEHOLDER),
      `(?:${localePattern})`
    )
  );

  return {
    pattern: new RegExp(
      `${escapeRegExp(sharedPrefix)}(?:${urlAlternatives.join('|')})${URL_END_PATTERN}`,
      'g'
    ),
    targetByUrlKey,
    toUrlKey,
    blogMetadata,
  };
};

/** Returns the replacer of a page locale, compiling it on first use. */
const getUrlReplacer = (pageLocale?: LocalesValues): UrlReplacer => {
  const docMetadata = getIntlayer('doc-metadata', pageLocale) as DocMetadata[];
  const blogMetadata = getIntlayer(
    'blog-metadata',
    pageLocale
  ) as DocMetadata[];

  let replacerByLocale = urlReplacerCache.get(docMetadata);

  if (!replacerByLocale) {
    replacerByLocale = new Map();
    urlReplacerCache.set(docMetadata, replacerByLocale);
  }

  let replacer = replacerByLocale.get(pageLocale);

  if (!replacer || replacer.blogMetadata !== blogMetadata) {
    replacer = buildUrlReplacer(docMetadata, blogMetadata, pageLocale);
    replacerByLocale.set(pageLocale, replacer);
  }

  return replacer;
};

/**
 * Replaces GitHub or localized URLs in the provided content with their target
 * pages routes, in a single pass over the content.
 *
 * @param content - Raw markdown or HTML content.
 * @param pageLocale - Locale the routes are localized to.
 * @returns Content with URLs rewritten to the correct locale-aware routes
 *          and stripped of the base domain.
 */
export const urlRenamer = (
  content: string,
  pageLocale?: LocalesValues
): string => {
  if (!content) return '';

  const { pattern, targetByUrlKey, toUrlKey } = getUrlReplacer(pageLocale);

  if (targetByUrlKey.size === 0) return content;

  return content.replace(
    pattern,
    (githubUrl) => targetByUrlKey.get(toUrlKey(githubUrl)) ?? githubUrl
  );
};
