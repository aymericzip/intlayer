import { CLIENT_DICTIONARY_CHUNKS_GLOBAL } from '@intlayer/config/defaultValues';
import type {
  DictionarySelector,
  ProviderVariantBase,
} from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { getHydrationDictionaryFlagVariant } from '../flags/getFlag';
import {
  parseDictionarySelector,
  resolveDictionaryArgument,
} from './qualifiedDictionary';
import {
  collectQualifiedLeaves,
  isQualifiedDynamicLoaderMap,
  type QualifiedLeafMap,
} from './qualifiedDynamicLoader';

/** Browser URLs of a plain dynamic dictionary's chunks, by locale. */
export type PlainClientDictionaryChunks = Record<string, readonly string[]>;

/**
 * Browser URLs of a collection's or a variant's chunks: its loader map, with
 * the URLs of each entry's chunk in place of its loader.
 */
export type QualifiedClientDictionaryChunks = QualifiedLeafMap<
  readonly string[]
>;

/** Browser URLs of the dynamic dictionary chunks, by key. */
export type ClientDictionaryChunks = Record<
  string,
  PlainClientDictionaryChunks | QualifiedClientDictionaryChunks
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
  /** Variant of the provider, used when the call names none. */
  contextVariant?: ProviderVariantBase;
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

/** Whether recorded chunks belong to a collection or a variant. */
const isQualifiedClientDictionaryChunks = (
  recordedChunks: ClientDictionaryChunks[string]
): recordedChunks is QualifiedClientDictionaryChunks =>
  isQualifiedDynamicLoaderMap(recordedChunks);

/**
 * URLs a client build recorded for one read: the locale's chunk of a plain
 * dictionary, or the chunks of the entries a collection's or a variant's read
 * targets, walked like the browser walks its loaders.
 */
const getRecordedUrls = (
  recordedChunks: ClientDictionaryChunks[string],
  locale: LocalesValues,
  selector: DictionarySelector | undefined
): readonly string[] => {
  if (!isQualifiedClientDictionaryChunks(recordedChunks)) {
    return recordedChunks[locale] ?? NO_URLS;
  }

  const { missed, leaves } = collectQualifiedLeaves<readonly string[]>(
    recordedChunks,
    locale,
    selector
  );
  if (missed) return NO_URLS;

  return [...new Set(leaves.flatMap(({ leaf }) => leaf))];
};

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
  contextVariant,
  publicRoot = '/',
  render,
}: ServerDictionaryRead): readonly string[] => {
  const recordedChunks = (globalThis as ClientDictionaryChunksScope)[
    CLIENT_DICTIONARY_CHUNKS_GLOBAL
  ]?.[dictionaryKey];
  if (!recordedChunks) return NO_URLS;

  const { locale, selector } = parseDictionarySelector<LocalesValues>(
    resolveDictionaryArgument({
      localeOrSelector: localeOrSelector as
        | LocalesValues
        | DictionarySelector
        | undefined,
      contextLocale,
      contextVariant,
      // The server renders the variant a flag picks without a visitor
      flagVariant:
        process.env.INTLAYER_FLAG_CONTENT === 'false'
          ? undefined
          : getHydrationDictionaryFlagVariant(dictionaryKey),
      dictionaryKey,
    })
  );
  if (!locale) return NO_URLS;

  const recordedUrls = getRecordedUrls(recordedChunks, locale, selector);
  if (!recordedUrls.length) return NO_URLS;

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
