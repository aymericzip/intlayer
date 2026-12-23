import {
  getClientDictionaryChunkUrls,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import type {
  Dictionary,
  DictionarySelectorForGroup,
  MaybeGetter,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { useContext } from 'solid-js';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useDictionary as useDictionaryClient } from '../client/useDictionary';
import {
  addServerHeadModulePreloads,
  createAsyncValue,
  trackAsyncValue,
} from '../solidCompat';

/**
 * Server-rendering counterpart of `useDictionaryDynamic`, emitted by the
 * optimizer in the server bundle so dynamic-mode dictionaries render
 * synchronously from static JSON.
 *
 * The second argument is either a locale or a selector object
 * (`{ item }`, `{ variant }`, optionally with `locale`),
 * forwarded to the client `useDictionary`.
 *
 * The discarded async value is load-bearing: Solid assigns hydration ids from
 * a positional counter shared by async primitives and element `data-hk` keys,
 * and the client bundle creates the same primitives per call (see
 * `useLoadDynamic`) — without the matching slots here, every subsequent
 * hydration key shifts and event bindings are silently lost.
 * `ssrLoadFrom: 'initial'` keeps the dictionary out of the Solid 1 SSR
 * serialization payload, so it is not shipped twice in the HTML.
 *
 * It also announces the browser chunks of the dictionary in the rendered
 * locale (`<link rel="modulepreload">`), so the browser downloads them
 * alongside the page's JavaScript instead of once hydration asks for them.
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
) => {
  const serverValue = createAsyncValue(
    () => dictionary,
    (resolvedDictionary) => resolvedDictionary,
    { initialValue: dictionary, ssrLoadFrom: 'initial' }
  );

  trackAsyncValue(serverValue);

  const context = useContext(IntlayerClientContext);

  addServerHeadModulePreloads((render) =>
    getClientDictionaryChunkUrls({
      dictionaryKey: dictionary.key,
      localeOrSelector: readMaybeGetter(localeOrSelector),
      contextLocale: context?.locale?.(),
      contextVariant: context?.variant?.(),
      render,
    })
  );

  return useDictionaryClient(dictionary, localeOrSelector);
};
