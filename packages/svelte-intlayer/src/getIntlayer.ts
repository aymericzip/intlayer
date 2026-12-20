import {
  type AwaitableContent,
  getIntlayerWithPlugins,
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
 * Get dictionary content by key for Svelte applications.
 *
 * The second argument is either a locale or a selector object (`{ item }`,
 * `{ variant }`, optionally combined with `locale`).
 *
 * The result is read synchronously, or awaited: `await getIntlayer(…)` also
 * resolves request-bound locales, and the build plugins point it at the
 * requested locale's chunk alone.
 *
 * @param key The dictionary key to retrieve
 * @param localeOrSelector The target locale or selector (optional)
 * @returns Transformed dictionary content optimized for Svelte
 */
export const getIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A
): AwaitableContent<
  DeepTransformContent<DictionaryRegistryResult<T, A>, ExtractSelectorLocale<A>>
> => getIntlayerWithPlugins(key, localeOrSelector, getPlugins) as any;
