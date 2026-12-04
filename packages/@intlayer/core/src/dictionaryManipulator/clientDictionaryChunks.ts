import { CLIENT_DICTIONARY_CHUNKS_GLOBAL } from '@intlayer/config/defaultValues';
import type { LocalesValues } from '@intlayer/types/module_augmentation';

/** Browser URLs of the dynamic dictionary chunks, by key then locale. */
export type ClientDictionaryChunks = Record<
  string,
  Record<string, readonly string[]>
>;

type ClientDictionaryChunksScope = typeof globalThis & {
  [CLIENT_DICTIONARY_CHUNKS_GLOBAL]?: ClientDictionaryChunks;
};

/** A dictionary read during a server render. */
export type ServerDictionaryRead = {
  /** Key of the dictionary read. */
  dictionaryKey: string;
  /** Call-site argument: a locale, or a selector that may carry one. */
  localeOrSelector?: unknown;
  /** Locale of the provider, used when the call names none. */
  contextLocale?: LocalesValues;
  /**
   * Prefix of the file names a client built with a relative base recorded
   * (Nuxt's `cdnURL` or `baseURL`). Defaults to `/`.
   */
  publicRoot?: string;
  /**
   * Identifies the server render (any object living as long as it). URLs
   * already returned for it are left out, for frameworks that do not
   * deduplicate head tags themselves.
   */
  render?: object;
};

/** Returned when there is nothing to announce, to avoid allocating. */
const NO_URLS: readonly string[] = [];

/** URLs already returned, per server render. */
const returnedUrlsByRender = new WeakMap<object, Set<string>>();

/** Whether a recorded URL is relative to the public root (no `/`, no scheme). */
const isRootRelative = (url: string): boolean =>
  !url.startsWith('/') && !/^[a-z][a-z\d+.-]*:/i.test(url);

/** The locale a read resolves to: the call's, else the provider's. */
const getReadLocale = (
  localeOrSelector: unknown,
  contextLocale: LocalesValues | undefined
): LocalesValues | undefined =>
  (typeof localeOrSelector === 'object' && localeOrSelector !== null
    ? (localeOrSelector as { locale?: LocalesValues }).locale
    : (localeOrSelector as LocalesValues | undefined)) || contextLocale;

/**
 * Browser URLs of the chunks the client loads for a dictionary read during a
 * server render: the chunk holding the content in the read's locale, then the
 * chunks it imports. Server renderers announce them
 * (`<link rel="modulepreload">`), so the browser downloads them alongside the
 * page's JavaScript instead of once hydration asks for them.
 *
 * Empty unless a build-tool plugin registered the client build's chunks in
 * the server bundle (see `CLIENT_DICTIONARY_CHUNKS_GLOBAL`), so static
 * dictionaries and other bundlers announce nothing.
 */
export const getClientDictionaryChunkUrls = ({
  dictionaryKey,
  localeOrSelector,
  contextLocale,
  publicRoot = '/',
  render,
}: ServerDictionaryRead): readonly string[] => {
  const locale = getReadLocale(localeOrSelector, contextLocale);
  if (!locale) return NO_URLS;

  const recordedUrls = (globalThis as ClientDictionaryChunksScope)[
    CLIENT_DICTIONARY_CHUNKS_GLOBAL
  ]?.[dictionaryKey]?.[locale];
  if (!recordedUrls?.length) return NO_URLS;

  // One client build records one kind of URL: test the first only
  const urls = isRootRelative(recordedUrls[0]!)
    ? recordedUrls.map((url) => `${publicRoot.replace(/\/?$/, '/')}${url}`)
    : recordedUrls;
  if (!render) return urls;

  const returnedUrls = returnedUrlsByRender.get(render) ?? new Set<string>();
  returnedUrlsByRender.set(render, returnedUrls);

  const unreturnedUrls = urls.filter((url) => !returnedUrls.has(url));
  for (const url of unreturnedUrls) returnedUrls.add(url);

  return unreturnedUrls;
};
