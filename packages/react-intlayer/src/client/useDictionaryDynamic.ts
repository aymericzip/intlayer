'use client';

import {
  type DynamicLoaderMap,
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
import { useContext } from 'react';
import { getDictionary } from '../getDictionary';
import { DynamicDictionaryCollectorContext } from './dynamicDictionaryCollectorContext';
import { IntlayerClientContext } from './IntlayerProvider';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveRead } from './useLiveRead';
// `useLoadDynamic` is a suspender cache, not a React hook — aliased to a
// non-hook name so it can be invoked in loops / conditionally (e.g. when a
// collection loads several chunks at once).
import {
  hasDynamicEntry,
  useLoadDynamic as loadDynamicChunk,
  peekDynamic,
  startDynamic,
} from './useLoadDynamic';
import {
  createDynamicLocaleWarmer,
  registerDynamicLocaleWarmer,
  warmDynamicLocale,
} from './warmDynamicLocale';

/**
 * Starts a chunk once; on a cache miss, first starts every rendered
 * dictionary's load for that locale so a locale switch costs one round trip,
 * not one per dictionary.
 */
const startDynamicChunk = <T>(
  cacheKey: string,
  loader: () => Promise<T>,
  locale: string
): Promise<T> => {
  if (!hasDynamicEntry(cacheKey)) warmDynamicLocale(locale);

  return startDynamic<T>(cacheKey, loader);
};

/**
 * Client-side hook that lazily loads a dictionary and returns its content.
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
  const dynamicDictionaryCollector = useContext(
    DynamicDictionaryCollectorContext
  );

  const dictionaryKey = String(key);
  const loaderMap = dictionaryPromise as DynamicLoaderMap;
  const { readForRender } = useLiveRead(dictionaryKey);

  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(dictionaryKey);

  const { locale, selector } = resolveDictionaryRead({
    localeOrSelector: callArgument,
    contextLocale: currentLocale,
    contextVariant,
    flagVariant,
    dictionaryKey,
  });

  registerDynamicLocaleWarmer(
    dictionaryKey,
    createDynamicLocaleWarmer((warmedLocale) =>
      getDynamicChunks(
        loaderMap,
        dictionaryKey,
        warmedLocale as LocalesValues,
        selector
      )
    )
  );

  return readForRender(() =>
    resolveDynamicContent({
      loaderMap,
      key: dictionaryKey,
      locale,
      selector,
      // A server render records what it reads, to stream it with the HTML
      peekChunk: dynamicDictionaryCollector
        ? (cacheKey) =>
            dynamicDictionaryCollector.record(
              cacheKey,
              peekDynamic<Dictionary>(cacheKey)
            )
        : peekDynamic,
      startChunk: (cacheKey, loader) =>
        startDynamicChunk(cacheKey, loader, String(locale)),
      loadChunk: (cacheKey, promise) => {
        const dictionary = loadDynamicChunk<Dictionary>(cacheKey, promise);

        return (
          dynamicDictionaryCollector?.record(cacheKey, dictionary) ?? dictionary
        );
      },
      transform: (dictionary, argument) => getDictionary(dictionary, argument),
    })
  );
};
