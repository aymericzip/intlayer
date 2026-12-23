import {
  type DynamicLoaderMap,
  getDictionarySelectorCacheKey,
  getDynamicChunks,
  type QualifiedDynamicLoaderMap,
  resolveDictionaryRead,
  resolveDynamicContent,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import type { Dictionary, MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionarySelectorForKey,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { useContext, useEffect } from 'preact/hooks';
import { getDictionary } from '../getDictionary';
import { IntlayerClientContext } from './IntlayerProvider';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveRead } from './useLiveRead';
// `useLoadDynamic` is a suspender cache, not a hook — aliased to a non-hook
// name so it can be invoked in loops / conditionally (collection chunks).
import {
  useLoadDynamic as loadDynamicChunk,
  peekDynamic,
  preloadDynamic,
  startDynamic,
} from './useLoadDynamic';
import { registerDynamicLocaleWarmer } from './warmDynamicLocale';

/**
 * Preact hook that lazily loads a dictionary and returns its content.
 *
 * The locale, selector, chunk selection and transform are resolved by the
 * shared `resolveDictionaryRead` / `resolveDynamicContent`, so this hook only
 * contributes the provider context and the Suspense cache.
 *
 * If the locale is not provided (directly or through the selector), the client
 * context locale is used.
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
  const callArgument = readMaybeGetter(localeOrSelector);
  const { locale: currentLocale, variant: contextVariant } =
    useContext(IntlayerClientContext) ?? {};

  const dictionaryKey = String(key);
  const loaderMap = dictionaryPromise as DynamicLoaderMap;
  const { readForRender } = useLiveRead(dictionaryKey);

  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(dictionaryKey, currentLocale);

  const { locale, selector } = resolveDictionaryRead({
    localeOrSelector: callArgument,
    contextLocale: currentLocale,
    contextVariant,
    flagVariant,
    dictionaryKey,
  });

  // A read pinned to its own locale loads nothing on a provider locale switch
  const followsProvider = String(locale) === String(currentLocale);
  // Selectors are often inline objects: compared by value. The build flag drops
  // the key computation when no dictionary uses selectors.
  const selectorCacheKey =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? getDictionarySelectorCacheKey(selector)
      : '';

  useEffect(() => {
    if (!followsProvider) return;

    return registerDynamicLocaleWarmer((warmedLocale) =>
      getDynamicChunks(
        loaderMap,
        dictionaryKey,
        warmedLocale as LocalesValues,
        selector
      )
        .filter(
          ({ cacheKey, preloaded }) =>
            !preloaded && peekDynamic(cacheKey) === undefined
        )
        .map(({ cacheKey, loader }) => preloadDynamic(cacheKey, loader))
    );
  }, [loaderMap, dictionaryKey, selectorCacheKey, followsProvider]);

  return readForRender(() =>
    resolveDynamicContent({
      loaderMap,
      key: dictionaryKey,
      locale,
      selector,
      peekChunk: peekDynamic,
      startChunk: startDynamic,
      loadChunk: (cacheKey, promise) => loadDynamicChunk(cacheKey, promise),
      transform: (dictionary, argument) => getDictionary(dictionary, argument),
    })
  );
};
