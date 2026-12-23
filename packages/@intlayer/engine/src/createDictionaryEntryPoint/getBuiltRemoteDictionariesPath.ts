import type { IntlayerConfig } from '@intlayer/types/config';
import { listBuiltDictionaryFiles } from './listBuiltDictionaryFiles';

/** Lists the dictionaries fetched from the CMS. */
export const getBuiltRemoteDictionariesPath = (
  configuration: IntlayerConfig,
  excludeKeys: string[] = []
): Promise<string[]> =>
  listBuiltDictionaryFiles(
    configuration.system.remoteDictionariesDir,
    '.json',
    configuration,
    excludeKeys
  );
