import {
  getRequestedLocale,
  type Plugins,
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
 *
 * @param getPluginsForLocale - Plugins of the read locale; hooks pass their
 *   own set (see `createInstancePlugins`).
 */
export const readIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  getPluginsForLocale: (locale?: LocalesValues) => Plugins[] = getPlugins
): DeepTransformContent<
  DictionaryRegistryResult<T, A>,
  ExtractSelectorLocale<A>
> =>
  readIntlayerCore(
    key,
    localeOrSelector,
    getPluginsForLocale(getRequestedLocale(localeOrSelector))
  ) as any;
