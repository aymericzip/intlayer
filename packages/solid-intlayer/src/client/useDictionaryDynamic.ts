import {
  type DictionaryRead,
  type DynamicChunkTransform,
  type DynamicContent,
  type DynamicLoaderMap,
  getDictionarySelectorCacheKey,
  getDynamicChunkArgument,
  getDynamicChunks,
  isQualifiedDynamicLoaderMap,
  parseDictionarySelector,
  QUALIFIER_DYNAMIC_TYPES_KEY,
  type QualifiedDynamicLoaderMap,
  readMaybeGetter,
  resolveDictionaryRead,
  resolveDynamicContent,
  resolveDynamicContentAsync,
} from '@intlayer/core/dictionaryManipulator';
import { readForRender } from '@intlayer/core/live';
import type {
  Dictionary,
  DictionarySelector,
  MaybeGetter,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionarySelectorForKey,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { createMemo, useContext } from 'solid-js';
import { getDictionary } from '../getDictionary';
import type { DeepTransformContent } from '../plugins';
import { createAsyncValue, trackAsyncValue } from '../solidCompat';
import { createContentProxy } from './contentProxy';
import { IntlayerClientContext, type IntlayerValue } from './IntlayerProvider';
import { useInterpretedDictionary } from './useDictionary';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveVersion } from './useLiveVersion';
import { useLoadDynamic } from './useLoadDynamic';

type DynamicDictionarySource = DictionaryRead & {
  cacheKey: string;
};

/**
 * Loaded chunks stay raw (serializable for hydration) and are interpreted
 * inside the component owner. A collection's metadata is plain data, resolved
 * right away — its index holds no dictionary to interpret anyway.
 */
const keepRawChunk: DynamicChunkTransform<Dictionary> = (dictionary) =>
  dictionary;
const readChunkMetadata: DynamicChunkTransform<Dictionary> = (
  dictionary,
  argument
) => getDictionary(dictionary, argument) as Dictionary;

/** Never called: the synchronous read only runs once every chunk is loaded. */
const failToLoadChunk = (cacheKey: string): never => {
  throw new Error(`Dictionary chunk "${cacheKey}" is not loaded.`);
};

/**
 * On the client side, Hook that lazily loads a dictionary and returns its
 * reactive content.
 *
 * The locale, selector and chunk selection are resolved by the shared
 * `resolveDictionaryRead` / `resolveDynamicContentAsync`; this hook only adds
 * Solid's resources and owner-scoped interpretation.
 *
 * If the locale is not provided (directly or through the selector), it will
 * use the locale from the client context.
 */
export const useDictionaryDynamic = <
  const T extends Dictionary,
  const K extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<K> = DeclaredLocales,
>(
  dictionaryPromise:
    | StrictModeLocaleMap<() => Promise<T>>
    | QualifiedDynamicLoaderMap,
  key: K,
  localeOrSelector?: MaybeGetter<A>
) => {
  // Reads outside a provider fall back to an empty context.
  const context: Partial<IntlayerValue> =
    useContext(IntlayerClientContext) ?? {};
  const dictionaryKey = String(key);
  const loaderMap = dictionaryPromise as DynamicLoaderMap;

  // A function argument is called again in each tracked read below
  const parseCallArgument = () =>
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? parseDictionarySelector<LocalesValues>(
          readMaybeGetter<LocalesValues | DictionarySelector>(localeOrSelector)
        )
      : {
          locale: readMaybeGetter(localeOrSelector) as
            | LocalesValues
            | undefined,
          selector: undefined,
        };

  const { locale: callLocale, selector: callSelector } = parseCallArgument();

  // Kept as an accessor — not resolved once — so a locale or variant change
  // re-runs the sources and resources below.
  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(
    () => dictionaryKey,
    () => context.locale?.(),
    dictionaryKey
  );

  const readAccessor = (): DictionaryRead =>
    resolveDictionaryRead({
      localeOrSelector: readMaybeGetter(localeOrSelector),
      contextLocale: context.locale?.(),
      contextVariant: context.variant?.(),
      flagVariant: flagVariant(),
      dictionaryKey,
    });

  // Identifies the raw chunk a single-entry read loads: `metadataOnly` only
  // changes how it is interpreted, so it is left out of the cache key.
  const sourceAccessor = (): DynamicDictionarySource => {
    const read = readAccessor();
    const chunkSelectorId =
      process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
        ? getDictionarySelectorCacheKey({
            ...read.selector,
            metadataOnly: undefined,
          })
        : '';

    return {
      ...read,
      cacheKey: chunkSelectorId
        ? `${dictionaryKey}.${read.locale}.${chunkSelectorId}`
        : `${dictionaryKey}.${read.locale}`,
    };
  };

  // Synchronous when the chunks are in memory: a build-tool plugin starts them
  // while the entry point evaluates. The loading boundary then never sees a
  // pending state, which hydration cannot recover from without losing nodes.
  const loadContent = (
    read: DictionaryRead,
    transform: DynamicChunkTransform<Dictionary>
  ): DynamicContent<Dictionary> | Promise<DynamicContent<Dictionary>> => {
    const { locale, selector } = read;
    const params = {
      loaderMap,
      key: dictionaryKey,
      locale,
      selector,
      transform,
    };
    const isLoaded = getDynamicChunks(
      loaderMap,
      dictionaryKey,
      locale,
      selector
    ).every(({ preloaded }) => preloaded);

    return isLoaded
      ? resolveDynamicContent<Dictionary>({
          ...params,
          loadChunk: failToLoadChunk,
        })
      : resolveDynamicContentAsync<Dictionary>(params);
  };

  // What `useDictionary` interprets a loaded chunk with: the call-site locale
  // (or `undefined` to follow the client context, like static dictionaries),
  // plus `metadataOnly`.
  // A function argument stays a function, so the interpretation follows it.
  const chunkArgument =
    typeof localeOrSelector === 'function'
      ? () => {
          const { locale, selector } = parseCallArgument();

          return getDynamicChunkArgument(locale, selector);
        }
      : getDynamicChunkArgument(callLocale, callSelector);

  // The `item` axis is the only one that can expand into several entries; when
  // it is declared but not selected, the result is a collection (array). Only
  // the call site can pin an item, so this stays a one-off check.
  const isCollection =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false' &&
    isQualifiedDynamicLoaderMap(loaderMap) &&
    loaderMap[QUALIFIER_DYNAMIC_TYPES_KEY].includes('item') &&
    callSelector?.item === undefined;

  if (isCollection) {
    // Collection: load only the targeted entries, then interpret each inside
    // the component owner scope so a real array is exposed (so `<For>` works)
    // and owner-scoped context (router, markdown, editor) stays available.
    // Tracks the variant as well as the locale, so an ambient variant change
    // reloads the targeted chunks.
    const resolvedEntries = createAsyncValue(readAccessor, (read) =>
      loadContent(
        read,
        callSelector?.metadataOnly ? readChunkMetadata : keepRawChunk
      )
    );

    const liveVersion = useLiveVersion(() => dictionaryKey);

    const accessor = createMemo(() => {
      const resolved = resolvedEntries();

      if (!Array.isArray(resolved)) return [];

      // Already final: plain records, never interpreted
      if (callSelector?.metadataOnly) return resolved;

      const { locale } = readAccessor();

      return readForRender(
        () => resolved.map((dictionary) => getDictionary(dictionary, locale)),
        liveVersion(),
        context.liveTransferCollector?.resolveDictionary
      );
    });

    // Read the async value in a render effect so the loading boundary holds
    // without aborting the component body before the proxy below is consumed.
    trackAsyncValue(resolvedEntries);

    return createContentProxy(accessor) as DeepTransformContent<T['content']>;
  }

  // Single entry (plain dictionary, variant, selected item): load its chunk,
  // then interpret it like a static dictionary so pending-safety, owner-scoped
  // interpretation and every node type (markdown / html / nested) match.
  const dictionary = useLoadDynamic<Dictionary, DynamicDictionarySource>(
    sourceAccessor,
    (source) => {
      const requireDictionary = (
        content: DynamicContent<Dictionary>
      ): Dictionary => {
        if (content === null) {
          throw new Error(
            `No dynamic dictionary chunk found for key "${dictionaryKey}" and locale "${source.locale}".`
          );
        }

        return content as Dictionary;
      };
      const content = loadContent(source, keepRawChunk);

      return content instanceof Promise
        ? content.then(requireDictionary)
        : requireDictionary(content);
    }
  );

  return useInterpretedDictionary(
    dictionary,
    chunkArgument as MaybeGetter<LocalesValues>,
    flagVariant
  ) as DeepTransformContent<T['content']>;
};
