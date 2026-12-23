import { IMPORT_MODE } from '@intlayer/config/defaultValues';
import { getDictionaries } from '@intlayer/entry';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

/**
 * Creates a check of whether a dictionary loads dynamically: without one, a
 * page has nothing to preload. Memoized, and read on the first call: the
 * import modes need the dictionaries on disk.
 *
 * @param intlayerConfig - Resolved Intlayer configuration.
 */
export const createDynamicDictionariesCheck = (
  intlayerConfig: IntlayerConfig
): (() => boolean) => {
  let hasDynamicDictionaries: boolean | undefined;

  return () => {
    hasDynamicDictionaries ??= (
      Object.values(getDictionaries(intlayerConfig)) as Dictionary[]
    ).some(
      (dictionary) =>
        (dictionary.importMode ??
          intlayerConfig.dictionary?.importMode ??
          IMPORT_MODE) === 'dynamic'
    );

    return hasDynamicDictionaries;
  };
};
