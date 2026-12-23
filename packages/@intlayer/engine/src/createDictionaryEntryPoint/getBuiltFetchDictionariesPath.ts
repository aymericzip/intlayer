import type { IntlayerConfig } from '@intlayer/types/config';
import { listBuiltDictionaryFiles } from './listBuiltDictionaryFiles';

/** Lists the live loaders of the dictionaries. */
export const getBuiltFetchDictionariesPath = (
  configuration: IntlayerConfig,
  format: 'cjs' | 'esm' = 'esm',
  excludeKeys: string[] = []
): Promise<string[]> =>
  listBuiltDictionaryFiles(
    configuration.system.fetchDictionariesDir,
    format === 'cjs' ? '.cjs' : '.mjs',
    configuration,
    excludeKeys
  );
