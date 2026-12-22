import {
  type DynamicLoaderMap,
  type QualifiedDynamicLoaderMap,
  readMaybeGetter,
  resolveDynamicContentAsync,
} from '@intlayer/core/dictionaryManipulator';
import type {
  Dictionary,
  DictionarySelector,
  MaybeGetter,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { getDictionary } from '../getDictionary';
import { resolveServerDictionaryRead } from './resolveServerDictionaryRead';
import { useDictionary } from './useDictionary';

/** What the build plugins pass: loaders, or the content in static mode. */
export type AwaitableDictionary<T extends Dictionary = Dictionary> =
  | StrictModeLocaleMap<() => Promise<T>>
  | QualifiedDynamicLoaderMap
  | QualifiedDictionaryGroup
  | T;

/** A loader map only holds locales and markers, never `content`. */
const isBundledDictionary = <T extends Dictionary>(
  dictionary: AwaitableDictionary<T>
): dictionary is T | QualifiedDictionaryGroup => 'content' in dictionary;

/**
 * Awaited twin of `useDictionary` and `useDictionaryDynamic`, for async Server
 * Components.
 *
 * React cannot resume an async component that suspends (`react.use`, or a
 * thrown promise), so the build plugins compile a `useIntlayer` call written
 * directly in an async function to `await awaitDictionary(…)`.
 *
 * @param dictionary - Per-locale loaders, or the bundled dictionary.
 * @param key - Dictionary key.
 * @param localeOrSelector - Locale or selector of the call site.
 * @param fallbackLocale - Locale used when neither the call site nor the
 *                         server context gives one.
 */
export const awaitDictionary = async <
  const T extends Dictionary,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  dictionary: AwaitableDictionary<T>,
  key: string,
  localeOrSelector?: MaybeGetter<A>,
  fallbackLocale?: DeclaredLocales
) => {
  const callArgument = readMaybeGetter(localeOrSelector);

  if (isBundledDictionary(dictionary)) {
    return useDictionary(
      dictionary as Dictionary,
      callArgument as LocalesValues | undefined,
      fallbackLocale
    );
  }

  return resolveDynamicContentAsync({
    ...resolveServerDictionaryRead(key, callArgument, fallbackLocale),
    loaderMap: dictionary as DynamicLoaderMap,
    key,
    transform: (loadedDictionary, argument) =>
      getDictionary(loadedDictionary, argument),
  });
};
