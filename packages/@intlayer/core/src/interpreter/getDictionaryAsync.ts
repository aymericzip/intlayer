import type {
  Dictionary,
  DictionarySelector,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  type DynamicLoaderMap,
  resolveDynamicContentAsync,
} from '../dictionaryManipulator/dynamicDictionary';
import type { PlainDynamicLoaderMap } from '../dictionaryManipulator/plainDynamicLoader';
import {
  getDictionarySelectorCacheKey,
  parseDictionarySelector,
} from '../dictionaryManipulator/qualifiedDictionary';
import type { QualifiedDynamicLoaderMap } from '../dictionaryManipulator/qualifiedDynamicLoader';
import type { PluginsForLocale } from './awaitableContent';
import {
  createPluginScopedStore,
  getPluginScopedEntries,
} from './dictionaryTransformCache';
import type {
  DeepTransformContent,
  IInterpreterPluginState,
  Plugins,
} from './getContent';
import { getDictionary } from './getDictionary';
import {
  resolveInterpreterLocaleAsync,
  resolveSettledInterpreterLocale,
} from './resolveInterpreterLocale';

/**
 * Content already resolved for a `key + locale + selector` triple, or the
 * in-flight promise resolving it, scoped by plugin array (see
 * `PluginScopedStore`). Storing the promise itself makes the cache double as
 * an in-flight deduplication table: concurrent calls for the same chunk await
 * one single load.
 */
const contentPromiseCache = createPluginScopedStore<Promise<unknown>>();

/**
 * Whether the build plugins passed the bundled dictionary itself (static import
 * mode) instead of a loader map. A loader map only holds locales and markers,
 * never `content`.
 */
const isBundledDictionary = (value: unknown): value is Dictionary =>
  typeof value === 'object' && value !== null && 'content' in value;

/** Promises of content read from a bundled dictionary, per content object. */
const bundledContentPromises = new WeakMap<object, Promise<unknown>>();

/** Returns the same resolved promise for the same content object. */
const toContentPromise = (content: unknown): Promise<unknown> => {
  if (typeof content !== 'object' || content === null) {
    return Promise.resolve(content);
  }

  const cachedPromise = bundledContentPromises.get(content);
  if (cachedPromise) return cachedPromise;

  const contentPromise = Promise.resolve(content);
  bundledContentPromises.set(content, contentPromise);

  return contentPromise;
};

/**
 * Reads the content of one locale: from the bundled dictionary, or from the
 * chunk its loader map points to, loaded once.
 */
const readContentAsync = (
  dictionaryLoaders:
    | PlainDynamicLoaderMap<Dictionary>
    | QualifiedDynamicLoaderMap
    | Dictionary,
  key: string,
  localeTarget: LocalesValues,
  selector: DictionarySelector | undefined,
  plugins: Plugins[] | undefined
): Promise<unknown> => {
  if (isBundledDictionary(dictionaryLoaders)) {
    return toContentPromise(
      getDictionary(
        dictionaryLoaders,
        process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false' && selector
          ? { ...selector, locale: localeTarget }
          : localeTarget,
        plugins
      )
    );
  }

  const selectorCacheKey =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? getDictionarySelectorCacheKey(selector)
      : '';
  const cacheKey = `${key}_${localeTarget}_${selectorCacheKey}`;
  const cachedContents = getPluginScopedEntries(
    contentPromiseCache,
    plugins,
    true
  )!;

  const cachedContent = cachedContents.get(cacheKey);
  if (cachedContent) return cachedContent;

  const contentPromise = resolveDynamicContentAsync({
    loaderMap: dictionaryLoaders as DynamicLoaderMap,
    key,
    locale: localeTarget,
    selector,
    transform: (dictionary, argument) =>
      getDictionary(dictionary, argument, plugins),
  });

  cachedContents.set(cacheKey, contentPromise);

  // A rejected load must not stay cached, or every later call replays the
  // same failure without ever retrying the chunk.
  contentPromise.catch(() => cachedContents.delete(cacheKey));

  return contentPromise;
};

/**
 * Implementation behind every `getDictionaryAsync`: loads the chunk of the
 * resolved locale and transforms it with the plugins built for that locale.
 *
 * The locale may only be known once the asynchronous resolvers ran, so
 * framework bindings pass their `getPlugins` instead of a plugin array. When it
 * is already known, repeated reads return the same promise, as React `use()`
 * requires.
 *
 * @param dictionaryLoaders - Plain or qualified per-locale loader map, or the
 *                            bundled dictionary in static import mode.
 * @param key - Dictionary key, used to namespace the chunk cache.
 * @param localeOrSelector - The locale, or a selector object.
 * @param getPluginsForLocale - Builds the plugins for the resolved locale.
 */
export const getDictionaryAsyncWithPlugins = (
  dictionaryLoaders:
    | PlainDynamicLoaderMap<Dictionary>
    | QualifiedDynamicLoaderMap
    | Dictionary,
  key: string,
  localeOrSelector: LocalesValues | DictionarySelector | undefined,
  getPluginsForLocale: PluginsForLocale
): Promise<unknown> => {
  let locale: LocalesValues | undefined;
  let selector: DictionarySelector | undefined;

  if (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false') {
    const parsed = parseDictionarySelector<LocalesValues>(localeOrSelector);
    locale = parsed.locale;
    selector = parsed.selector;
  } else {
    // Selectors are unused in this project (build-time flag): the argument can
    // only be a locale, so the selector parsing is dead code.
    locale = localeOrSelector as LocalesValues | undefined;
  }

  const readContent = (localeTarget: LocalesValues): Promise<unknown> =>
    readContentAsync(
      dictionaryLoaders,
      key,
      localeTarget,
      selector,
      getPluginsForLocale(localeTarget)
    );

  const settledLocale = resolveSettledInterpreterLocale(locale);

  if (!settledLocale) return resolveInterpreterLocaleAsync().then(readContent);

  try {
    return readContent(settledLocale);
  } catch (error) {
    return Promise.reject(error);
  }
};

/**
 * Loads a single locale chunk of a dictionary and returns its transformed
 * content.
 *
 * Counterpart of {@link getDictionary} for the per-locale loader maps emitted
 * in `.intlayer/dynamic_dictionaries/`: instead of receiving a dictionary
 * holding every locale, it receives the loader map and awaits only the chunk
 * the requested locale needs.
 *
 * The loader map is either plain (`locale → loader`) or qualified
 * (`locale → qualifierId → loader`, for collections and variants). For a
 * qualified map, only the chunk(s) the selector targets are loaded.
 *
 * Build plugins rewrite every awaited `getIntlayer('key', locale)` call into a
 * `getDictionaryAsync(loaderMap, 'key', locale)` one, so applications call
 * {@link getIntlayer} and never this function directly. For a dictionary in
 * `static` import mode, they pass the bundled dictionary instead of a loader
 * map: it already holds every locale, so it is resolved without loading.
 *
 * @param dictionaryLoaders - Plain or qualified per-locale loader map, or the
 *                            bundled dictionary in static import mode.
 * @param key - Dictionary key, used to namespace the chunk cache.
 * @param localeOrSelector - The locale, or a selector object (`{ item }`,
 *                           `{ variant }`, optionally with `locale`).
 * @param plugins - Node transformers. Defaults to the base interpreter set.
 */
export const getDictionaryAsync = <
  const T extends Dictionary,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  dictionaryLoaders: PlainDynamicLoaderMap<T> | QualifiedDynamicLoaderMap,
  key: string,
  localeOrSelector?: A,
  plugins?: Plugins[]
): Promise<
  DeepTransformContent<
    T['content'],
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
> =>
  getDictionaryAsyncWithPlugins(
    dictionaryLoaders as PlainDynamicLoaderMap<Dictionary>,
    key,
    localeOrSelector,
    () => plugins
  ) as Promise<any>;
