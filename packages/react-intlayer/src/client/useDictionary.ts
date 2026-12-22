'use client';

import {
  getDictionarySelectorCacheKey,
  resolveDictionaryArgument,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import type {
  Dictionary,
  DictionarySelectorForGroup,
  QualifiedDictionaryGroup,
  MaybeGetter,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { useContext, useMemo } from 'react';
import { getDictionary } from '../getDictionary';
import { IntlayerClientContext } from './IntlayerProvider';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveRead } from './useLiveRead';

/**
 * Client-side hook that transforms a dictionary (or qualified dictionary
 * group) and returns the content.
 *
 * If the locale is not provided (directly or through the selector), it will
 * use the locale from the client context. The same applies to the variant,
 * which falls back to the provider's ambient `variant`.
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
) => {
  const callArgument = readMaybeGetter(localeOrSelector);
  const { locale: currentLocale, variant: contextVariant } =
    useContext(IntlayerClientContext) ?? {};

  // Layers the provider's locale and variant under the call-site argument.
  // This is the seam the build-time optimize transform lands on: it rewrites
  // `useIntlayer('key', selector)` into `useDictionary(dict, selector)`, so an
  // ambient variant has to be applied here to survive the rewrite.
  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(dictionary.key);

  const argument =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? resolveDictionaryArgument({
          localeOrSelector: callArgument,
          contextLocale: currentLocale,
          contextVariant,
          flagVariant,
          dictionaryKey: dictionary.key,
        })
      : (callArgument ?? currentLocale);

  // Stable identity of the resolved argument for memoization — a provider
  // variant is often a fresh object literal on every render, so the dependency
  // has to be its serialization, never its reference.
  const argumentIdentity =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false' &&
    typeof argument === 'object' &&
    argument !== null
      ? `${argument.locale ?? ''}|${getDictionarySelectorCacheKey(argument)}`
      : argument;

  const { liveVersion, readForRender } = useLiveRead(dictionary.key);

  return useMemo(
    () => readForRender(() => getDictionary<T, A>(dictionary, argument as A)),
    [dictionary.key, argumentIdentity, liveVersion]
  );
};
