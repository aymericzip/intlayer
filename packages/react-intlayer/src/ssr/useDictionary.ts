import {
  getClientDictionaryChunkUrls,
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
import { useContext } from 'react';
import * as ReactDOM from 'react-dom';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useDictionary as useClientDictionary } from '../client/useDictionary';

/** `preloadModule` ships with React 19; older versions announce nothing. */
const { preloadModule } = ReactDOM as {
  preloadModule?: (href: string) => void;
};

/**
 * Server-rendering counterpart of `useDictionaryDynamic`, emitted by the
 * optimizer in the server bundle so dynamic-mode dictionaries render
 * synchronously from static JSON.
 *
 * It also announces the browser chunks of the dictionary in the rendered
 * locale (`<link rel="modulepreload">`, deduplicated by React per request), so
 * the browser downloads them alongside the page's JavaScript: hydration then
 * finds the content instead of waiting for a second round trip.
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
  const { locale: contextLocale, variant: contextVariant } =
    useContext(IntlayerClientContext) ?? {};

  if (preloadModule) {
    for (const url of getClientDictionaryChunkUrls({
      dictionaryKey: dictionary.key,
      localeOrSelector: callArgument,
      contextLocale,
      contextVariant,
    })) {
      preloadModule(url);
    }
  }

  return useClientDictionary(dictionary, callArgument);
};
