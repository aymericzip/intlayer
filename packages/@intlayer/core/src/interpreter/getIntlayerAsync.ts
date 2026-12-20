import type { DictionarySelector } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionaryRegistryResult,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import type {
  DeepTransformContent,
  IInterpreterPluginState,
  Plugins,
} from './getContent';
import { getIntlayer } from './getIntlayer';

/**
 * Picks one dictionary by its key and resolves its content for the given
 * locale or selector, loading that locale alone.
 *
 * @deprecated `getIntlayer` is awaitable: use `await getIntlayer(key, locale)`.
 * The build plugins rewrite an awaited `getIntlayer` exactly like this call.
 *
 * @example
 * ```ts
 * const { title } = await getIntlayer('home-metadata', locale);
 * ```
 */
export const getIntlayerAsync = async <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): Promise<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
> => await getIntlayer<T, A>(key, localeOrSelector, plugins);
