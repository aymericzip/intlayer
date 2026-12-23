import type { IntlayerConfig } from '@intlayer/types/config';
import { listBuiltDictionaryFiles } from './listBuiltDictionaryFiles';

/** Lists the per-locale loaders of the dictionaries. */
export const getBuiltDynamicDictionariesPath = (
  configuration: IntlayerConfig,
  format: 'cjs' | 'esm' = 'esm',
  excludeKeys: string[] = []
): Promise<string[]> =>
  listBuiltDictionaryFiles(
    configuration.system.dynamicDictionariesDir,
    format === 'cjs' ? '.cjs' : '.mjs',
    configuration,
    excludeKeys
  );
