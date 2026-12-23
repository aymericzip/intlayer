import {
  readMaybeGetter,
  resolveDictionaryArgument,
} from '@intlayer/core/dictionaryManipulator';
import {
  collectTransformCacheWrites,
  deleteTransformCacheWrites,
} from '@intlayer/core/interpreter';
import { readForRender } from '@intlayer/core/live';
import type {
  Dictionary,
  DictionarySelectorForGroup,
  MaybeGetter,
  QualifiedDictionaryGroup,
  ResolveQualifiedDictionaryContent,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { type Accessor, createMemo, onCleanup, useContext } from 'solid-js';
import { getDictionary } from '../getDictionary';
import type { DeepTransformContent } from '../plugins';
import { createContentProxy } from './contentProxy';
import { createInstancePlugins } from './instancePlugins';
import { IntlayerClientContext, type IntlayerValue } from './IntlayerProvider';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveVersion } from './useLiveVersion';
import { unwrapLoadable } from './useLoadDynamic';

/**
 * Interprets a dictionary for the provider's locale and variant, in one memo.
 *
 * Shared by `useDictionary` and `useDictionaryDynamic`, which decide the flag
 * variant themselves: Solid 2 numbers the primitives of a component, so a
 * second flag subscription made only by the browser build would shift every
 * hydration id that follows.
 *
 * @param dictionary - A dictionary, or the stand-in of one still loading.
 * @param localeOrSelector - Call-site locale or selector.
 * @param flagVariant - Variant chosen by the feature flag driving it, if any.
 */
export const useInterpretedDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector: MaybeGetter<A> | undefined,
  flagVariant: Accessor<string | undefined>
): DeepTransformContent<
  ResolveQualifiedDictionaryContent<T, A>,
  ExtractSelectorLocale<A>
> => {
  // Reads outside a provider fall back to an empty context.
  const context: Partial<IntlayerValue> =
    useContext(IntlayerClientContext) ?? {};

  // Own plugin set: cached elements never leave this instance
  const getInstancePlugins = createInstancePlugins();

  const interpret = () => {
    const currentLocale = context?.locale?.();
    // Called in the memo, so the signals a function reads are tracked
    const callArgument = readMaybeGetter(localeOrSelector);

    // A dynamically loaded dictionary arrives as a per-component stand-in whose
    // content only appears once the chunk lands. Interpreting the settled
    // object instead keeps the transform stable — and cacheable — once it
    // lands, rather than tied to a stand-in that changes. While pending, the stand-in is passed through unchanged so
    // reads stay safe, and this memo re-runs the moment it settles.
    const source = unwrapLoadable(dictionary) ?? dictionary;

    if (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false') {
      // Layers the provider's locale and variant under the call-site argument.
      // This is also the seam the build-time optimize transform lands on, which
      // rewrites `useIntlayer('key', selector)` into `useDictionary(dict, …)`.
      return getDictionary<T, A>(
        source,
        resolveDictionaryArgument({
          localeOrSelector: callArgument,
          contextLocale: currentLocale,
          contextVariant: context?.variant?.(),
          flagVariant: flagVariant(),
          dictionaryKey: dictionary.key,
        }) as A,
        getInstancePlugins
      );
    }

    const localeTarget = (callArgument ?? currentLocale) as A;

    return getDictionary<T, A>(source, localeTarget, getInstancePlugins);
  };

  // Read in the tracked part of an effect: a dynamic chunk may still load
  const liveVersion = useLiveVersion(
    () => (unwrapLoadable(dictionary) ?? dictionary).key
  );

  const accessor = createMemo(() => {
    const currentLiveVersion = liveVersion();
    const { result, writes } = collectTransformCacheWrites(() =>
      readForRender(interpret, currentLiveVersion)
    );

    // The elements this run built belong to this memo and die with it: forget
    // their cache entries then, so they never outlive their owner (and the
    // per-instance entries never pile up).
    if (writes.length > 0) onCleanup(() => deleteTransformCacheWrites(writes));

    return result;
  });

  return createContentProxy(accessor) as DeepTransformContent<
    ResolveQualifiedDictionaryContent<T, A>,
    ExtractSelectorLocale<A>
  >;
};

/**
 * On the client side, Hook that transforms a dictionary (or qualified
 * dictionary group) and returns its reactive content.
 *
 * The second argument is either a locale or a selector object
 * (`{ item }`, `{ variant }`, optionally with `locale`).
 *
 * If the locale is not provided (directly or through the selector), it will
 * use the locale from the client context.
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
): DeepTransformContent<
  ResolveQualifiedDictionaryContent<T, A>,
  ExtractSelectorLocale<A>
> => {
  const context: Partial<IntlayerValue> =
    useContext(IntlayerClientContext) ?? {};

  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(
    () => (unwrapLoadable(dictionary) ?? dictionary).key,
    () => context.locale?.(),
    // A dictionary still loading is a callable proxy: its key is unknown here
    typeof dictionary === 'function' ? undefined : dictionary.key
  );

  return useInterpretedDictionary<T, A>(
    dictionary,
    localeOrSelector,
    flagVariant
  );
};
