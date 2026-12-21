import {
  type DynamicLoaderMap,
  type QualifiedDynamicLoaderMap,
  resolveDictionaryRead,
  resolveDynamicContent,
} from '@intlayer/core/dictionaryManipulator';
import type { Dictionary } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionarySelectorForKey,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { useContext } from 'preact/hooks';
import { getDictionary } from '../getDictionary';
import { IntlayerClientContext } from './IntlayerProvider';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveRead } from './useLiveRead';
// `useLoadDynamic` is a suspender cache, not a hook — aliased to a non-hook
// name so it can be invoked in loops / conditionally (collection chunks).
import {
  useLoadDynamic as loadDynamicChunk,
  peekDynamic,
  startDynamic,
} from './useLoadDynamic';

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
  localeOrSelector?: A
) => {
  const { locale: currentLocale, variant: contextVariant } =
    useContext(IntlayerClientContext) ?? {};

  const dictionaryKey = String(key);
  const { readForRender } = useLiveRead(dictionaryKey);

  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(dictionaryKey, currentLocale);

  const { locale, selector } = resolveDictionaryRead({
    localeOrSelector,
    contextLocale: currentLocale,
    contextVariant,
    flagVariant,
    dictionaryKey,
  });

  return readForRender(() =>
    resolveDynamicContent({
      loaderMap: dictionaryPromise as DynamicLoaderMap,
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
