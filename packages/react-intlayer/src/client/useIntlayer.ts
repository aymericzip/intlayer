'use client';

import {
  getDictionarySelectorCacheKey,
  resolveDictionaryArgument,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import type { MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionarySelectorForKey,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { useContext, useMemo } from 'react';
import { readIntlayer } from '../readIntlayer';
import { IntlayerClientContext } from './IntlayerProvider';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveRead } from './useLiveRead';

/**
 * Client-side hook that picks one dictionary by its key and returns its content.
 *
 * The second argument is either a locale or a selector object:
 * - `{ item: 2 }` — collection item (omit `item` to get every item as array)
 * - `{ variant: 'black-friday' }` — named variant (omit for the `default` one)
 * - `{ variant: ['black-friday', 'promo'] }` — ordered preference chain
 * - `locale` composes with any selector and overrides the context locale
 *
 * `locale` and `variant` both fall back to the surrounding `IntlayerProvider`
 * when the call does not pin them.
 *
 * @param key - The unique key of the dictionary to retrieve.
 * @param localeOrSelector - Optional locale or selector.
 * @returns The dictionary content for the resolved entry and locale.
 *
 * @example
 * ```tsx
 * import { useIntlayer } from 'react-intlayer';
 *
 * const MyComponent = () => {
 *   const content = useIntlayer('my-dictionary-key');
 *   const faq2 = useIntlayer('faq', { item: 2 });
 *
 *   return <div>{content.myField.value}</div>;
 * };
 * ```
 */
export const useIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: MaybeGetter<A>
) => {
  const callArgument = readMaybeGetter(localeOrSelector);
  const { locale: currentLocale, variant: contextVariant } =
    useContext(IntlayerClientContext) ?? {};

  // Layers the provider's locale and variant under the call-site argument.
  // Selectors disabled project-wide (build-time flag) ⇒ the argument can only
  // be a locale, so the merge is dead code and is dropped by the bundler.
  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(key as string);

  const argument =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? resolveDictionaryArgument({
          localeOrSelector: callArgument,
          contextLocale: currentLocale,
          contextVariant,
          flagVariant,
          dictionaryKey: key as string,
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

  const { liveVersion, readForRender } = useLiveRead(key as string);

  return useMemo(
    () => readForRender(() => readIntlayer<T, A>(key, argument as A)),
    [key, argumentIdentity, liveVersion]
  );
};
