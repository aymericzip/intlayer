import type { IntlayerConfig } from '@intlayer/types/config';
import { listBuiltDictionaryFiles } from './listBuiltDictionaryFiles';

/** Lists the merged dictionaries. */
export const getBuiltDictionariesPath = (
  configuration: IntlayerConfig,
  excludeKeys: string[] = []
): Promise<string[]> =>
  listBuiltDictionaryFiles(
    configuration.system.dictionariesDir,
    '.json',
    configuration,
    excludeKeys
  );
