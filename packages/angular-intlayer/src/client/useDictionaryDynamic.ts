'use client';

import { computed, inject, type Signal, signal } from '@angular/core';
import {
  createDynamicContentStore,
  type DynamicLoaderMap,
  loadingContentPlaceholder,
  type QualifiedDynamicLoaderMap,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import { readDictionaryFlagVariant } from '@intlayer/core/flags';
import type { Dictionary, MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionarySelectorForKey,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { getDictionary } from '../getDictionary';
import type { DeepTransformContent } from '../plugins';
import { INTLAYER_TOKEN, type IntlayerProvider } from './installIntlayer';
import {
  FLAG_HYDRATION_VERSION,
  useFlagVariantVersion,
} from './useFlagVariantVersion';
import { useLiveVersion } from './useLiveVersion';

/** Content cache shared by every dynamic read of the app. */
const dynamicContentStore = createDynamicContentStore<unknown>(
  (dictionary, argument) => getDictionary(dictionary, argument)
);

/**
 * Lazily loads a dictionary (plain or qualified) and returns its reactive
 * content.
 *
 * The locale, selector, chunk selection and transform are resolved by the
 * shared dynamic content store, so only the chunk(s) the read targets are
 * loaded. The content follows the provider locale and
 * variant, keeping the previous content on screen while the next one loads.
 *
 * If the locale is not provided (directly or through the selector), it will use
 * the locale from the client context.
 */
export const useDictionaryDynamic = <
  const T extends Dictionary,
  const K extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<K> = DeclaredLocales,
>(
  dictionaryPromise:
    | StrictModeLocaleMap<() => Promise<T>>
    | QualifiedDynamicLoaderMap,
  key: K,
  localeOrSelector?: MaybeGetter<A>
): Signal<DeepTransformContent<T['content']>> => {
  const intlayer = inject<IntlayerProvider>(INTLAYER_TOKEN);
  const readContent = dynamicContentStore.createReader(
    dictionaryPromise as DynamicLoaderMap,
    String(key)
  );

  /** Bumped when a load lands, so the content reads the store again. */
  const settledLoadCount = signal(0);
  const liveVersion = useLiveVersion(String(key));
  const flagVersion = useFlagVariantVersion(String(key));
  let latestContent: unknown = loadingContentPlaceholder;

  return computed(() => {
    settledLoadCount();

    // Re-read whenever the provider locale or variant changes. Settles outside
    // the computation, where writing a signal is allowed.
    const settled = readContent(
      {
        // Called in the computed, so the signals a function reads are tracked
        localeOrSelector: readMaybeGetter(localeOrSelector),
        contextLocale: intlayer?.locale(),
        contextVariant: intlayer?.variant?.(),
        // Variant chosen by the feature flag driving it, if any
        flagVariant:
          process.env.INTLAYER_FLAG_CONTENT === 'false'
            ? undefined
            : readDictionaryFlagVariant(
                String(key),
                flagVersion() !== FLAG_HYDRATION_VERSION,
                intlayer?.locale() as string | undefined
              ),
        liveVersion: liveVersion(),
      },
      () => settledLoadCount.update((count) => count + 1)
    );

    if (settled) latestContent = settled.content;

    return latestContent as DeepTransformContent<T['content']>;
  });
};
