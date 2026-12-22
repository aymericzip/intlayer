import { readMaybeGetter } from '@intlayer/core/dictionaryManipulator';
import type {
  Dictionary,
  DictionarySelector,
  MaybeGetter,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  type AwaitableDictionary,
  awaitDictionary as awaitDictionaryBase,
} from 'react-intlayer/server';
import { getFallbackLocale } from './ambientLocale';

/**
 * What a `useIntlayer` call written directly in an async Server Component
 * compiles to: React cannot resume an async component that suspends, so both
 * the locale carried by the request and the content are awaited.
 */
export const awaitDictionary = async <
  const T extends Dictionary,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  dictionary: AwaitableDictionary<T>,
  key: string,
  localeOrSelector?: MaybeGetter<A>
) => {
  const callArgument = readMaybeGetter(localeOrSelector);

  return awaitDictionaryBase<T, A>(
    dictionary,
    key,
    callArgument,
    await getFallbackLocale(callArgument)
  );
};
