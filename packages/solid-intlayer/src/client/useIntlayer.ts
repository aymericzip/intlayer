import {
  readMaybeGetter,
  resolveDictionaryArgument,
} from '@intlayer/core/dictionaryManipulator';
import {
  collectTransformCacheWrites,
  deleteTransformCacheWrites,
} from '@intlayer/core/interpreter';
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
import { createMemo, onCleanup, useContext } from 'solid-js';
import type { DeepTransformContent } from '../plugins';
import { readIntlayer } from '../readIntlayer';
import { createContentProxy } from './contentProxy';
import { createInstancePlugins } from './instancePlugins';
import { IntlayerClientContext, type IntlayerValue } from './IntlayerProvider';
import { useDictionaryFlagVariant } from './useDictionaryFlagVariant';
import { useLiveVersion } from './useLiveVersion';

/**
 * Solid hook that picks one dictionary by its key and returns its reactive content.
 *
 * The second argument is either a locale or a selector object:
 * - `{ item: 2 }` — collection item (omit `item` to get every item as array)
 * - `{ variant: 'black-friday' }` — named variant (omit for the `default` one)
 * - `locale` composes with any selector and overrides the context locale
 *
 * Supports both direct property access and the accessor call form:
 * - `content.myField.value` — reactive when used inside JSX or other Solid reactive contexts
 * - `content()` — backward-compatible accessor form
 *
 * @param key - The unique key of the dictionary to retrieve.
 * @param localeOrSelector - Optional locale or selector.
 * @returns Reactive content accessible via property access or function call.
 *
 * @example
 * ```tsx
 * import { useIntlayer } from 'solid-intlayer';
 *
 * const MyComponent = () => {
 *   const content = useIntlayer('my-dictionary-key');
 *   const faq2 = useIntlayer('faq', { item: 2 });
 *
 *   return <div>{content.myField.value}</div>;
 * };
 * ```
 */
export const useIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: MaybeGetter<A>
): DeepTransformContent<
  DictionaryRegistryResult<T, A>,
  ExtractSelectorLocale<A>
> => {
  // Reads outside a provider fall back to an empty context.
  const context: Partial<IntlayerValue> =
    useContext(IntlayerClientContext) ?? {};

  const liveVersion = useLiveVersion(() => key as string);

  // Variant chosen by the feature flag driving this dictionary, if any
  const flagVariant = useDictionaryFlagVariant(
    () => key as string,
    () => context?.locale?.(),
    key as string
  );

  // Own plugin set: cached elements never leave this instance
  const getInstancePlugins = createInstancePlugins();

  const interpret = () => {
    const currentLocale = context?.locale?.();
    // Called in the memo, so the signals a function reads are tracked
    const callArgument = readMaybeGetter(localeOrSelector);

    if (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false') {
      // Layers the provider's locale and variant under the call-site argument.
      return readIntlayer<T, A>(
        key,
        resolveDictionaryArgument({
          localeOrSelector: callArgument,
          contextLocale: currentLocale,
          contextVariant: context?.variant?.(),
          flagVariant: flagVariant(),
          dictionaryKey: key as string,
        }) as A,
        getInstancePlugins
      );
    }

    const localeTarget = (callArgument ?? currentLocale) as A;

    return readIntlayer<T, A>(key, localeTarget, getInstancePlugins);
  };

  const accessor = createMemo(() => {
    const currentLiveVersion = liveVersion();
    const { result, writes } = collectTransformCacheWrites(() =>
      readForRender(interpret, currentLiveVersion)
    );

    // The elements this run built belong to this memo and die with it: forget
    // their cache entries then, so they never outlive their owner
    if (writes.length > 0) onCleanup(() => deleteTransformCacheWrites(writes));

    return result;
  });

  return createContentProxy(accessor) as DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    ExtractSelectorLocale<A>
  >;
};
