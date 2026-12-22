import { readMaybeGetter } from '@intlayer/core/dictionaryManipulator';
import type { QualifiedDynamicLoaderMap } from '@intlayer/core/dictionaryManipulator';
import type {
  Dictionary,
  DictionarySelector,
  MaybeGetter,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { useDictionaryDynamic as useDictionaryDynamicBase } from 'react-intlayer/server';
import { resolveFallbackLocale } from './ambientLocale';

/**
 * On the server side, hook that lazily loads a dictionary (plain or qualified)
 * and returns the content for the given locale or selector.
 *
 * If the locale is not provided, it will use the locale from the server
 * context, falling back to the locale carried by the request.
 */
export const useDictionaryDynamic = <
  const T extends Dictionary,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  dictionaryPromise:
    | StrictModeLocaleMap<() => Promise<T>>
    | QualifiedDynamicLoaderMap,
  key: string,
  localeOrSelector?: MaybeGetter<A>
): ReturnType<typeof useDictionaryDynamicBase<T, A>> => {
  const callArgument = readMaybeGetter(localeOrSelector);
  const fallbackLocale = resolveFallbackLocale(callArgument);

  return useDictionaryDynamicBase<T, A>(
    dictionaryPromise,
    key,
    callArgument,
    fallbackLocale
  );
};
