import {
  createDynamicContentStore,
  type DynamicLoaderMap,
  loadingContentPlaceholder,
  type QualifiedDynamicLoaderMap,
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

/** Content cache shared by every dynamic read of the page. */
const dynamicContentStore = createDynamicContentStore<unknown>(
  (dictionary, argument) => getDictionary(dictionary, argument)
);

const loadingProxy = (): any =>
  new Proxy(
    { isLoading: true, error: null },
    {
      get: (_target, prop) => {
        if (prop === 'isLoading') return true;
        if (prop === 'error') return null;
        // Any other access is safe while loading and renders ''
        return loadingContentPlaceholder;
      },
    }
  );

/** Merges the resolved content with the loading/error state. */
const withState = (value: unknown, isLoading = false) => {
  // A root node (e.g. a Markdown file) is a Svelte component. Keep it
  // callable and its metadata lazy without mutating the cached component.
  if (typeof value === 'function') {
    return new Proxy(value, {
      get: (target, property) => {
        if (property === 'isLoading') return isLoading;
        if (property === 'error') return null;
        return Reflect.get(target, property);
      },
    });
  }
  if (Array.isArray(value)) {
    return Object.assign(value.slice(), { isLoading, error: null });
  }
  if (value && typeof value === 'object') {
    return { ...value, isLoading, error: null };
  }
  return { isLoading, error: null };
};

/**
 * Svelte hook for dynamic dictionary loading.
 *
 * For a qualified loader map (collection / variant, possibly
 * combined), only the chunk(s) the selector targets are loaded. For a plain
 * loader map, the locale chunk is loaded.
 *
 * @param dictionaryPromise - Locale-keyed loader map, or a qualified loader map.
 * @param key - The dictionary key (used for cache namespacing).
 * @param localeOrSelector - Optional locale or selector, or a function
 * returning it, read again when the `$state` it reads changes.
 * @returns Readable store with the loaded dictionary content.
 */
export function useDictionaryDynamic<
  const T extends Dictionary,
  const K extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<K> = DeclaredLocales,
>(
  dictionaryPromise:
    | StrictModeLocaleMap<() => Promise<T>>
    | QualifiedDynamicLoaderMap,
  key: K,
  localeOrSelector?: MaybeGetter<A>
): Readable<
  DeepTransformContent<T['content']> & {
    isLoading: boolean;
    error: Error | null;
  }
> {
  const context = getIntlayerContext();
  const readContent = dynamicContentStore.createReader(
    dictionaryPromise as DynamicLoaderMap,
    String(key)
  );

  const contextLocaleStore = derived(
    intlayerStore,
    ($store) => context?.locale ?? $store.locale
  );

  const resolveLiveDictionary = getLiveTransferCollector()?.resolveDictionary;
  let resolvedContent: unknown;

  return derived(
    [
      contextLocaleStore,
      createLiveVersionStore(String(key)),
      createFlagVariantVersionStore(String(key)),
      toCallArgumentStore(localeOrSelector),
    ],
    ([$contextLocale, $liveVersion, $flagVersion, $callArgument], set) => {
      const publish = (content: unknown) => {
        resolvedContent = content;
        set(withState(content));
      };

      // Resolved per locale, so a locale pinned at the call site stays pinned
      // while an unpinned one follows the store.
      const settled = readContent(
        {
          localeOrSelector: $callArgument,
          contextLocale: $contextLocale,
          contextVariant: context?.variant,
          // Variant chosen by the feature flag driving it, if any
          flagVariant:
            process.env.INTLAYER_FLAG_CONTENT === 'false'
              ? undefined
              : readDictionaryFlagVariant(
                  String(key),
                  $flagVersion !== FLAG_HYDRATION_VERSION,
                  $contextLocale as string | undefined
                ),
          liveVersion: $liveVersion,
          resolveLiveDictionary,
        },
        publish,
        (error) => {
          console.error(error);
          set({ isLoading: false, error: error as Error } as any);
        }
      );

      if (settled) {
        publish(settled.content);
        return;
      }

      // Keeps the previous locale's content on screen while the next loads
      set(
        resolvedContent === undefined
          ? loadingProxy()
          : withState(resolvedContent, true)
      );
    },
    loadingProxy()
  );
}
