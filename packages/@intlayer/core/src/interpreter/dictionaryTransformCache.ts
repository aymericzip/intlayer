import type { Dictionary } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { Plugins } from './getContent';

/**
 * Entries scoped by the plugin array they were produced with.
 *
 * The base plugins are rebuilt on every call, so they cannot identify
 * themselves — but they are fully determined by the locale the entry key
 * already carries, so they share the `base` map. An explicitly passed array
 * keys its own map, held weakly.
 *
 * Keying on the array itself, rather than on an id derived from it, ties the
 * entries' lifetime to the array's. A dev server that re-evaluates a framework
 * package (Vite SSR after a content change) gets new plugin arrays from it: the
 * old arrays become unreachable and take their entries with them. A string id
 * instead added entries next to the old ones on every re-evaluation, and those
 * entries — rendered elements, plugin closures — kept each previous module
 * graph alive.
 */
export type PluginScopedStore<Value> = {
  /** Entries produced with the base interpreter plugins. */
  base: Map<string, Value>;
  /** Entries produced with an explicitly passed plugin array. */
  byPlugins: WeakMap<Plugins[], Map<string, Value>>;
};

/** Creates an empty {@link PluginScopedStore}. */
export const createPluginScopedStore = <Value>(): PluginScopedStore<Value> => ({
  base: new Map<string, Value>(),
  byPlugins: new WeakMap<Plugins[], Map<string, Value>>(),
});

/**
 * Returns the entries a store holds for a plugin array.
 *
 * @param store - The store to read.
 * @param plugins - The plugin array, or `undefined` for the base plugins.
 * @param shouldCreate - Whether to create the entries when they are absent.
 */
export const getPluginScopedEntries = <Value>(
  store: PluginScopedStore<Value>,
  plugins: Plugins[] | undefined,
  shouldCreate: boolean
): Map<string, Value> | undefined => {
  if (!plugins) return store.base;

  const existingEntries = store.byPlugins.get(plugins);
  if (existingEntries || !shouldCreate) return existingEntries;

  const entries = new Map<string, Value>();
  store.byPlugins.set(plugins, entries);

  return entries;
};

/**
 * Upper bound of transformed entries kept per dictionary and plugin set. A
 * dictionary is transformed once per `locale × selector`, so the realistic
 * count stays in the tens; the cap only guards pathological selector fan-out (a
 * collection read by hundreds of item ids). Reaching it drops those entries
 * rather than evicting one by one — the next reads simply re-transform.
 */
const MAX_ENTRIES_PER_DICTIONARY = 256;

/**
 * Transformed content, keyed first by the dictionary object it came from, then
 * by plugin set (see {@link PluginScopedStore}), then by `locale × selector`.
 *
 * Keying on the object rather than on the dictionary key is what makes this
 * safe for the paths the build optimization produces: `useDictionary` and
 * `useDictionaryDynamic` receive the dictionary itself, never its key, and a
 * dictionary replaced at runtime — a hot reload, a freshly loaded locale chunk
 * — is a new object, so it can never be served stale content. Being weak also
 * means a dictionary that goes out of scope takes its entries with it.
 */
const transformCache = new WeakMap<object, PluginScopedStore<unknown>>();

/**
 * Whether a value is a settled dictionary worth memoizing.
 *
 * Two kinds of argument are deliberately excluded, and both are callable:
 * - a callable stand-in proxy — `solid-intlayer`'s `useLoadDynamic` hands
 *   `getDictionary` a placeholder that reads a Solid resource on every property
 *   access, so its content changes the moment the chunk lands. Memoizing it
 *   would freeze the pending, empty state for the rest of the session.
 * - anything a non-typed caller passes that a `WeakMap` cannot hold as a key,
 *   which would otherwise throw instead of simply running uncached.
 */
const isMemoizableDictionary = (value: unknown): value is object =>
  value !== null && typeof value === 'object';

/**
 * Builds the cache key for one transformed entry. The plugin set is not part
 * of it: entries are already scoped by plugin array.
 *
 * @param locale - The resolved locale, already defaulted by the caller.
 * @param selectorCacheKey - Serialized selector, empty for a plain dictionary.
 */
export const getDictionaryTransformCacheKey = (
  locale: LocalesValues,
  selectorCacheKey: string
): string => `${locale}_${selectorCacheKey}`;

/**
 * Returns the entries cached for `dictionary` and `plugins`, creating them on
 * demand.
 */
const getTransformEntries = (
  dictionary: object,
  plugins: Plugins[] | undefined,
  shouldCreate: boolean
): Map<string, unknown> | undefined => {
  let store = transformCache.get(dictionary);

  if (!store) {
    if (!shouldCreate) return undefined;

    store = createPluginScopedStore<unknown>();
    transformCache.set(dictionary, store);
  }

  return getPluginScopedEntries(store, plugins, shouldCreate);
};

/**
 * Looks up the transformed content cached for `dictionary` under `cacheKey`.
 *
 * The hit is reported through a discriminated result rather than through the
 * value: `null` is a legitimate cached content — an unresolvable qualified
 * coordinate — so a miss can never be inferred from the value alone.
 *
 * @param plugins - The plugin array the transform runs with, or `undefined`
 *                  for the base plugins.
 */
export const readTransformCache = <Content>(
  dictionary: Dictionary | object,
  cacheKey: string,
  plugins?: Plugins[]
): { hit: true; content: Content } | { hit: false } => {
  if (!isMemoizableDictionary(dictionary)) return { hit: false };

  const entries = getTransformEntries(dictionary, plugins, false);

  if (!entries?.has(cacheKey)) return { hit: false };

  return { hit: true, content: entries.get(cacheKey) as Content };
};

/**
 * Stores transformed content for `dictionary` under `cacheKey`.
 *
 * @param plugins - The plugin array the transform ran with, or `undefined` for
 *                  the base plugins.
 * @returns The stored content, so callers can `return writeTransformCache(...)`.
 */
export const writeTransformCache = <Content>(
  dictionary: Dictionary | object,
  cacheKey: string,
  content: Content,
  plugins?: Plugins[]
): Content => {
  if (!isMemoizableDictionary(dictionary)) return content;

  const entries = getTransformEntries(dictionary, plugins, true)!;

  if (entries.size >= MAX_ENTRIES_PER_DICTIONARY) entries.clear();

  entries.set(cacheKey, content);
  activeWriteCollector?.push({ dictionary, cacheKey, content, plugins });

  return content;
};

/** One entry stored by {@link writeTransformCache}. */
export type TransformCacheWrite = {
  dictionary: object;
  cacheKey: string;
  content: unknown;
  /** The plugin array the entry is scoped to, `undefined` for the base set. */
  plugins?: Plugins[];
};

/** Receives the writes made while {@link collectTransformCacheWrites} runs. */
let activeWriteCollector: TransformCacheWrite[] | null = null;

/**
 * Runs `run` and reports every transform-cache entry it wrote, nested
 * dictionaries included.
 *
 * Frameworks whose transformed content holds owned, disposable elements
 * (Solid) use it to forget those entries once the scope that built the
 * elements is disposed — see {@link deleteTransformCacheWrites}.
 */
export const collectTransformCacheWrites = <Result>(
  run: () => Result
): { result: Result; writes: TransformCacheWrite[] } => {
  const previousCollector = activeWriteCollector;
  const writes: TransformCacheWrite[] = [];

  activeWriteCollector = writes;

  try {
    return { result: run(), writes };
  } finally {
    activeWriteCollector = previousCollector;
  }
};

/**
 * Removes entries reported by {@link collectTransformCacheWrites}. An entry
 * rewritten since then holds other content and is kept.
 */
export const deleteTransformCacheWrites = (
  writes: readonly TransformCacheWrite[]
): void => {
  for (const { dictionary, cacheKey, content, plugins } of writes) {
    const entries = getTransformEntries(dictionary, plugins, false);

    if (entries && entries.get(cacheKey) === content) entries.delete(cacheKey);
  }
};
