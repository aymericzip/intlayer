import { resolveDictionaryArgument } from '@intlayer/core/dictionaryManipulator';
import type {
  DictionarySelector,
  MaybeGetter,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionaryRegistryResult,
  DictionarySelectorForKey,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import type { DeepTransformContent } from '../plugins';
import { readIntlayer } from '../readIntlayer';
import { createContentProxy, type IntlayerLitProxy } from './IntlayerBinding';

/**
 * Returns the translated content for the given dictionary key, wrapped in an
 * {@link IntlayerLitProxy} so the caller can subscribe to locale changes via
 * a Lit `ReactiveController`.
 *
 * Matches the same signature as `react-intlayer` and all other framework
 * adapters:
 * ```ts
 * private content = useIntlayer('my-component').observe(this);
 * ```
 *
 * The babel/SWC optimization plugin transforms this at build time into either:
 * - static mode:  `useDictionary(_hash)` — synchronous JSON import
 * - dynamic mode: `useDictionaryDynamic(_dyn, 'key')` — lazy locale split
 *
 * In non-optimized builds (dev without babel) the content is read from
 * `getIntlayer`, again whenever the client locale or variant changes.
 */
export const useIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: MaybeGetter<A>
): IntlayerLitProxy<
  DeepTransformContent<DictionaryRegistryResult<T, A>, ExtractSelectorLocale<A>>
> =>
  // Layers the client's locale and ambient variant under the call-site argument
  createContentProxy(
    ({ contextLocale, contextVariant, flagVariant, callArgument }) => ({
      content:
        process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
          ? readIntlayer(
              key,
              resolveDictionaryArgument({
                localeOrSelector: callArgument,
                contextLocale,
                contextVariant,
                flagVariant,
                dictionaryKey: key as string,
              }) as A
            )
          : readIntlayer(key, (callArgument ?? contextLocale) as A),
    }),
    key as string,
    localeOrSelector as MaybeGetter<LocalesValues | DictionarySelector>
  );
