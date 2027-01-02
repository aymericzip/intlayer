import { log } from '@intlayer/config/built';
import { colorizeKey, getAppLogger } from '@intlayer/config/logger';
import { getDictionaries } from '@intlayer/entry';
import type { DictionarySelector } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionaryRegistryResult,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  type AwaitableContent,
  getRequestedLocale,
  type PluginsForLocale,
  toAwaitableContent,
  withRequestedLocale,
} from './awaitableContent';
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
 * Object.prototype methods libraries call on arbitrary values while inspecting
 * them — TanStack Router's `isPlainObject` reaches for `hasOwnProperty` on
 * every value it deep-compares. Answering them with another path proxy turns
 * a missing dictionary into `hasOwnProperty is not a function`, thrown deep
 * inside the consumer, so they are forwarded to the real implementations.
 */
const PROTOTYPE_METHOD_NAMES = new Set<string | symbol>([
  'hasOwnProperty',
  'isPrototypeOf',
  'propertyIsEnumerable',
  'toLocaleString',
]);

/**
 * Creates a Recursive Proxy that returns the path of the accessed key
 * stringified. This prevents the app from crashing on undefined access.
 *
 * The proxy wraps a function so that calling any leaf — `keywords.join(', ')`,
 * `title.trim()` — resolves to the path too, instead of throwing
 * `join is not a function`. Being callable also keeps structural checks
 * (`Object.prototype.toString`) from mistaking it for a plain object worth
 * walking.
 */
const createSafeFallback = (path = ''): any => {
  return new Proxy((() => path) as Record<string | symbol, any>, {
    get: (target, prop) => {
      if (
        prop === 'toJSON' ||
        prop === Symbol.toPrimitive ||
        prop === 'toString' ||
        prop === 'valueOf'
      ) {
        return () => path;
      }
      if (prop === 'then') {
        return undefined; // Prevent it from being treated as a Promise
      }
      if (PROTOTYPE_METHOD_NAMES.has(prop)) {
        return (Object.prototype as Record<string | symbol, any>)[prop].bind(
          target
        );
      }
      if (prop === Symbol.iterator) {
        return function* () {
          yield path;
        };
      }

      // Recursively build the path (e.g., "myDictionary.home.title")
      const nextPath = path ? `${path}.${String(prop)}` : String(prop);
      return createSafeFallback(nextPath);
    },
  });
};

const warnedMissingDictionaries = new Set<string>();

/**
 * Stand-in for a dictionary missing from the registry in development: warns
 * once per key and returns a path proxy, so the app renders instead of
 * crashing.
 */
const getMissingDictionaryFallback = (key: string): any => {
  if (!warnedMissingDictionaries.has(key)) {
    // Log a warning instead of throwing (so developers know it's missing)
    const logger = getAppLogger({ log });
    logger(
      typeof window === 'undefined'
        ? `Dictionary ${colorizeKey(key)} was not found. Using fallback proxy.`
        : `Dictionary ${key} was not found. Using fallback proxy.`,
      {
        level: 'warn',
      }
    );
    warnedMissingDictionaries.add(key);
  }

  return createSafeFallback(key);
};

/**
 * Picks one dictionary by its key and returns its content, synchronously.
 *
 * Same content as {@link getIntlayer}, never awaitable: the hooks and
 * `getNesting` read through it, so their results stay plain objects (a
 * thenable is awaited by promise resolution, React Flight and Astro).
 *
 * @param key - Dictionary key.
 * @param localeOrSelector - The locale, or a selector object.
 * @param plugins - Node transformers. Defaults to the base interpreter set.
 */
export const readIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): DeepTransformContent<
  DictionaryRegistryResult<T, A>,
  IInterpreterPluginState,
  ExtractSelectorLocale<A>
> => {
  const dictionary = getDictionaries()[key];

  if (!dictionary && process.env.NODE_ENV === 'development') {
    return getMissingDictionaryFallback(key as string);
  }

  return getDictionary(dictionary!, localeOrSelector, plugins) as any;
};

/**
 * Implementation behind every `getIntlayer`: reads the dictionary
 * synchronously and makes the result awaitable (see {@link AwaitableContent}).
 *
 * Awaiting a read resolves to its own content when the locale is already known.
 * Otherwise the asynchronous resolvers are awaited, and the dictionary is
 * transformed with the plugins built for the locale they return.
 *
 * Framework bindings call it with their `getPlugins`; core `getIntlayer` with
 * the plugins its caller passed.
 *
 * @param key - Dictionary key.
 * @param localeOrSelector - The locale, or a selector object.
 * @param getPluginsForLocale - Builds the plugins for the locale read.
 */
export const getIntlayerWithPlugins = (
  key: DictionaryKeys,
  localeOrSelector: LocalesValues | DictionarySelector | undefined,
  getPluginsForLocale: PluginsForLocale
): unknown => {
  const dictionary = getDictionaries()[key];

  if (!dictionary && process.env.NODE_ENV === 'development') {
    // Not awaitable on purpose: `await` resolves to the fallback itself.
    return getMissingDictionaryFallback(key as string);
  }

  const requestedLocale = getRequestedLocale(localeOrSelector);
  const content = getDictionary(
    dictionary!,
    localeOrSelector,
    getPluginsForLocale(requestedLocale)
  );

  if (resolveSettledInterpreterLocale(requestedLocale)) {
    return toAwaitableContent(content);
  }

  return toAwaitableContent(content, async () => {
    // Only an awaited read can wait for request-bound locale sources
    const locale = await resolveInterpreterLocaleAsync();

    return getDictionary(
      dictionary!,
      withRequestedLocale(localeOrSelector, locale),
      getPluginsForLocale(locale)
    );
  });
};

/**
 * Picks one dictionary by its key and returns its content for the given
 * locale or selector.
 *
 * The result is read synchronously, or awaited:
 * - `getIntlayer('app').title` reads the bundled dictionary;
 * - `await getIntlayer('app')` also resolves request-bound locales (Next.js
 *   `headers()`), and the build plugins point it at the per-locale chunks of
 *   `.intlayer/dynamic_dictionaries/`, so only the requested locale is loaded.
 *
 * The second argument is either a locale (`'fr'`) or a selector object:
 * - `{ item: 2 }` — collection item (omit `item` to get every item as array)
 * - `{ variant: 'black-friday' }` — named variant (omit for the `default` one)
 * - `{ variant: { id: 'prod_abc', userId: '123' } }` — structured variant
 * - `locale` can be combined with any selector: `{ item: 2, locale: 'fr' }`
 *
 * @example
 * ```ts
 * const { title } = getIntlayer('my-key', 'fr');            // Static import
 * const { title } = await getIntlayer('my-key', 'fr');      // Dynamic import
 * ```
 */
export const getIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
> => getIntlayerWithPlugins(key, localeOrSelector, () => plugins) as any;
