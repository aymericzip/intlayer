import { resolveDictionaryArgument } from '@intlayer/core/dictionaryManipulator';
import { readDictionaryFlagVariant } from '@intlayer/core/flags';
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
import { derived, type Readable } from 'svelte/store';
import { getDictionary } from '../getDictionary';
import type { DeepTransformContent } from '../plugins';
import { toCallArgumentStore } from './callArgumentStore';
import {
  createFlagVariantVersionStore,
  FLAG_HYDRATION_VERSION,
} from './flagVariantStore';
import { getIntlayerContext } from './intlayerContext';
import { intlayerStore } from './intlayerStore';
import { getLiveTransferCollector } from './liveTransferStorage';
import { createLiveVersionStore } from './liveVersionStore';

/**
 * Svelte hook that transforms a dictionary (or qualified dictionary group) and
 * returns reactive content.
 *
 * @param dictionary The dictionary (or qualified group) to transform
 * @param localeOrSelector The target locale or selector (optional), or a
 * function returning it, read again when the `$state` it reads changes
 * @returns Reactive store with transformed dictionary content
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
): Readable<
  DeepTransformContent<
    ResolveQualifiedDictionaryContent<T, A>,
    ExtractSelectorLocale<A>
  >
> => {
  const context = getIntlayerContext();
  const resolveLiveDictionary = getLiveTransferCollector()?.resolveDictionary;

  // Create a derived store that reactively updates when locale changes
  return derived(
    [
      intlayerStore,
      createLiveVersionStore(dictionary.key),
      createFlagVariantVersionStore(dictionary.key),
      toCallArgumentStore(localeOrSelector),
    ],
    ([$store, $liveVersion, $flagVersion, $callArgument]) =>
      readForRender(
        () => {
          const contextLocale = context?.locale ?? $store.locale;

          if (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false') {
            // Layers the provider's locale and variant under the call-site argument.
            // This is also the seam the build-time optimize transform lands on, which
            // rewrites `useIntlayer('key', selector)` into `useDictionary(dict, …)`.
            return getDictionary(
              dictionary,
              resolveDictionaryArgument({
                localeOrSelector: $callArgument,
                contextLocale,
                contextVariant: context?.variant,
                // Variant chosen by the feature flag driving it, if any
                flagVariant:
                  process.env.INTLAYER_FLAG_CONTENT === 'false'
                    ? undefined
                    : readDictionaryFlagVariant(
                        dictionary.key,
                        $flagVersion !== FLAG_HYDRATION_VERSION,
                        contextLocale as string | undefined
                      ),
                dictionaryKey: dictionary.key,
              }) as A
            );
          }

          return getDictionary(
            dictionary,
            ($callArgument ?? contextLocale) as A
          );
        },
        $liveVersion,
        resolveLiveDictionary
      )
  );
};
