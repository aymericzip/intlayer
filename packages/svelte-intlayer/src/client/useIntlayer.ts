import { resolveDictionaryArgument } from '@intlayer/core/dictionaryManipulator';
import { readDictionaryFlagVariant } from '@intlayer/core/flags';
import { readForRender } from '@intlayer/core/live';
import type { MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionaryRegistryResult,
  DictionarySelectorForKey,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { derived, type Readable } from 'svelte/store';
import type { DeepTransformContent } from '../plugins';
import { readIntlayer } from '../readIntlayer';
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
 * Svelte hook that picks one dictionary by its key and returns its reactive content.
 *
 * It returns a readable store that reactively updates whenever the locale changes.
 *
 * The second argument is either a locale or a selector object:
 * - `{ item: 2 }` — collection item (omit `item` to get every item as array)
 * - `{ variant: 'black-friday' }` — named variant (omit for the `default` one)
 * - `locale` composes with any selector and overrides the context locale
 *
 * Pass a function to follow component state: `() => ({ variant })` runs in a
 * rune-tracked scope, so the content updates when `variant` changes.
 *
 * @param key - The unique key of the dictionary to retrieve.
 * @param localeOrSelector - Optional locale or selector.
 * @returns A readable store with the transformed dictionary content.
 *
 * @example
 * ```svelte
 * <script>
 *   import { useIntlayer } from 'svelte-intlayer';
 *   const content = useIntlayer('my-dictionary-key');
 *   const faq2 = useIntlayer('faq', { item: 2 });
 * </script>
 *
 * <div>{$content.myField.value}</div>
 * ```
 */
export const useIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: MaybeGetter<A>
): Readable<
  DeepTransformContent<DictionaryRegistryResult<T, A>, ExtractSelectorLocale<A>>
> => {
  const context = getIntlayerContext();
  const resolveLiveDictionary = getLiveTransferCollector()?.resolveDictionary;

  // Create a derived store that reactively updates when locale changes
  return derived(
    [
      intlayerStore,
      createLiveVersionStore(key as string),
      createFlagVariantVersionStore(key as string),
      toCallArgumentStore(localeOrSelector),
    ],
    ([$store, $liveVersion, $flagVersion, $callArgument]) =>
      readForRender(
        () => {
          const contextLocale = context?.locale ?? $store.locale;

          if (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false') {
            // Layers the provider's locale and variant under the call-site argument.
            return readIntlayer(
              key,
              resolveDictionaryArgument({
                localeOrSelector: $callArgument,
                contextLocale,
                contextVariant: context?.variant,
                // Variant chosen by the feature flag driving it, if any
                flagVariant:
                  process.env.INTLAYER_FLAG_CONTENT === 'false'
                    ? undefined
                    : readDictionaryFlagVariant(
                        key as string,
                        $flagVersion !== FLAG_HYDRATION_VERSION,
                        contextLocale as string | undefined
                      ),
                dictionaryKey: key as string,
              }) as A
            );
          }

          return readIntlayer(key, ($callArgument ?? contextLocale) as A);
        },
        $liveVersion,
        resolveLiveDictionary
      )
  );
};
