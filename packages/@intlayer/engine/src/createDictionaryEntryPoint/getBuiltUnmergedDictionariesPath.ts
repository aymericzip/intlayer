import type { IntlayerConfig } from '@intlayer/types/config';
import { listBuiltDictionaryFiles } from './listBuiltDictionaryFiles';

/** Lists the declarations of each dictionary. */
export const getBuiltUnmergedDictionariesPath = (
  configuration: IntlayerConfig,
  excludeKeys: string[] = []
): Promise<string[]> =>
  listBuiltDictionaryFiles(
    configuration.system.unmergedDictionariesDir,
    '.json',
    configuration,
    excludeKeys
  );
