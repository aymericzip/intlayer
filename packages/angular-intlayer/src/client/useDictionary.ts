import { computed, inject, type Signal } from '@angular/core';
import {
  readMaybeGetter,
  resolveDictionaryArgument,
} from '@intlayer/core/dictionaryManipulator';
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
import { getDictionary } from '../getDictionary';
import type { DeepTransformContent } from '../plugins';
import { INTLAYER_TOKEN, type IntlayerProvider } from './installIntlayer';
import {
  FLAG_HYDRATION_VERSION,
  useFlagVariantVersion,
} from './useFlagVariantVersion';
import { useLiveVersion } from './useLiveVersion';

/**
 * Angular hook that transforms a dictionary (or qualified dictionary group)
 * and returns its reactive content for the given locale or selector.
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
): Signal<
  DeepTransformContent<
    ResolveQualifiedDictionaryContent<T, A>,
    ExtractSelectorLocale<A>
  >
> => {
  const intlayer = inject<IntlayerProvider>(INTLAYER_TOKEN);

  /** a *stable* reactive dictionary object */
  const liveVersion = useLiveVersion(dictionary.key);
  const flagVersion = useFlagVariantVersion(dictionary.key);

  const content = computed(() =>
    readForRender(() => {
      const currentLocale = intlayer?.locale();
      // Called in the computed, so the signals a function reads are tracked
      const callArgument = readMaybeGetter(localeOrSelector);

      if (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false') {
        // Layers the provider's locale and variant under the call-site argument.
        // This is also the seam the build-time optimize transform lands on, which
        // rewrites `useIntlayer('key', selector)` into `useDictionary(dict, …)`.
        return getDictionary(
          dictionary,
          resolveDictionaryArgument({
            localeOrSelector: callArgument,
            contextLocale: currentLocale,
            contextVariant: intlayer?.variant?.(),
            // Variant chosen by the feature flag driving it, if any
            flagVariant:
              process.env.INTLAYER_FLAG_CONTENT === 'false'
                ? undefined
                : readDictionaryFlagVariant(
                    dictionary.key,
                    flagVersion() !== FLAG_HYDRATION_VERSION,
                    currentLocale as string | undefined
                  ),
            dictionaryKey: dictionary.key,
          }) as A
        ) as any;
      }

      return getDictionary(
        dictionary,
        (callArgument ?? currentLocale) as A
      ) as any;
    }, liveVersion())
  );

  return content; // all consumers keep full reactivity
};
