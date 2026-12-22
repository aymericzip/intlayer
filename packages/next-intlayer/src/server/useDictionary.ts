import { readMaybeGetter } from '@intlayer/core/dictionaryManipulator';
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
import { useDictionary as useDictionaryBase } from 'react-intlayer/server';
import { resolveFallbackLocale } from './ambientLocale';

/**
 * On the server side, hook that transforms a dictionary (or qualified
 * dictionary group) and returns the content for the given locale or selector.
 *
 * If the locale is not provided, it will use the locale from the server
 * context, falling back to the locale carried by the request.
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
): ReturnType<typeof useDictionaryBase<T, A>> => {
  const callArgument = readMaybeGetter(localeOrSelector);
  const fallbackLocale = resolveFallbackLocale(callArgument);

  return useDictionaryBase<T, A>(dictionary, callArgument, fallbackLocale);
};
