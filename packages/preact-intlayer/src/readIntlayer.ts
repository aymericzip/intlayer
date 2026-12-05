import {
  getRequestedLocale,
  readIntlayer as readIntlayerCore,
} from '@intlayer/core/interpreter';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionaryRegistryResult,
  DictionarySelectorForKey,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { type DeepTransformContent, getPlugins } from './plugins';

/**
 * Synchronous read behind the hooks: the content `getIntlayer` returns, never
 * awaitable, so hook results stay plain objects.
 *
 * Internal: not exported from the package entry.
 */
export const readIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A
): DeepTransformContent<
  DictionaryRegistryResult<T, A>,
  ExtractSelectorLocale<A>
> =>
  readIntlayerCore(
    key,
    localeOrSelector,
    getPlugins(getRequestedLocale(localeOrSelector))
  ) as any;
