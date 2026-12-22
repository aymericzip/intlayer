import {
  loadDynamicDictionary,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import { resolveInterpreterLocale } from '@intlayer/core/interpreter';
import type { Dictionary, MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { useContext } from 'solid-js';
import { IntlayerClientContext } from './IntlayerProvider';
import { useDictionary } from './useDictionary';

/**
 * On the server side, Hook that transform a dictionary and return the content
 *
 * If the locale is not provided, it will use the locale from the client context
 */
export const useDictionaryAsync = async <
  const T extends Dictionary,
  const L extends LocalesValues = DeclaredLocales,
>(
  dictionaryPromise: StrictModeLocaleMap<() => Promise<T>>,
  locale?: MaybeGetter<L>
) => {
  const { locale: currentLocale } = useContext(IntlayerClientContext) ?? {};
  const localeTarget =
    readMaybeGetter(locale) ?? currentLocale() ?? resolveInterpreterLocale();

  const dictionary = (await loadDynamicDictionary(
    dictionaryPromise,
    localeTarget as LocalesValues
  )) as T;

  return useDictionary<T, L>(dictionary, localeTarget as L);
};
