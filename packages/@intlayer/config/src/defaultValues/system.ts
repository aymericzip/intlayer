import type { SystemConfig } from '@intlayer/types/config';

/** Directory of every generated file, relative to the base directory. */
export const INTLAYER_DIR = '.intlayer';

/** Generated folders of `SystemConfig`, each derived from `system.dir`. */
export type SystemDirectoryField = Exclude<
  keyof SystemConfig,
  'baseDir' | 'dir' | 'outputFormat'
>;

/**
 * Name of each generated folder inside `system.dir`: the one place that
 * declares the layout of `.intlayer`.
 */
export const SYSTEM_DIRECTORIES = {
  mainDir: 'main',
  dictionariesDir: 'dictionary',
  unmergedDictionariesDir: 'unmerged_dictionary',
  remoteDictionariesDir: 'remote_dictionary',
  dynamicDictionariesDir: 'dynamic_dictionary',
  fetchDictionariesDir: 'fetch_dictionary',
  typesDir: 'types',
  moduleAugmentationDir: 'types',
  configDir: 'config',
  cacheDir: 'cache',
  tempDir: 'tmp',
  flagsDir: 'flag',
  navigationDir: 'navigation',
} as const satisfies Record<SystemDirectoryField, string>;
