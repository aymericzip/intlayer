import type {
  PlainDynamicLoaderMap,
  QualifiedDynamicLoaderMap,
} from '@intlayer/core/dictionaryManipulator';
import { getDictionaryAsyncWithPlugins } from '@intlayer/core/interpreter';
import type {
  Dictionary,
  DictionarySelector,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { type DeepTransformContent, getPlugins } from './plugins';

/**
 * Loads the chunk of one locale from a per-locale loader map and returns its
 * transformed content.
 *
 * Applications write `await getIntlayer('key', locale)`: the build plugins
 * rewrite that call into this one, pointing it at the loader map emitted in
 * `.intlayer/dynamic_dictionaries/`. For a dictionary in `static` import mode
 * they pass the bundled dictionary, resolved without loading.
 *
 * @param dictionaryLoaders - Plain or qualified per-locale loader map, or the
 *                            bundled dictionary in static import mode.
 * @param key - Dictionary key, used to namespace the chunk cache.
 * @param localeOrSelector - The locale, or a selector object (`{ item }`,
 *                           `{ variant }`, optionally with `locale`).
 */
export const getDictionaryAsync = <
  const T extends Dictionary,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  dictionaryLoaders: PlainDynamicLoaderMap<T> | QualifiedDynamicLoaderMap,
  key: string,
  localeOrSelector?: A
): Promise<DeepTransformContent<T['content'], ExtractSelectorLocale<A>>> =>
  getDictionaryAsyncWithPlugins(
    dictionaryLoaders as PlainDynamicLoaderMap,
    key,
    localeOrSelector,
    getPlugins
  ) as Promise<any>;
