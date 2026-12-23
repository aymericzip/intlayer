import type { Dictionary, ImportMode } from '@intlayer/types/dictionary';

/**
 * Import modes of the dictionaries that differ from the project-wide one, for
 * the `dictionaryModeMap` option of the `@intlayer/swc` plugin.
 *
 * The plugin falls back to its `importMode` option for any other dictionary.
 * Leaving those out matters: it parses its options again for every file.
 *
 * @param dictionaries - The compiled dictionaries of the project.
 * @param defaultImportMode - The project-wide import mode.
 * @returns The overriding import modes, keyed by dictionary key.
 */
export const getDictionaryModeOverrides = (
  dictionaries: Pick<Dictionary, 'key' | 'importMode'>[],
  defaultImportMode: ImportMode
): Record<string, ImportMode> => {
  const dictionaryModeOverrides: Record<string, ImportMode> = {};

  for (const { key, importMode } of dictionaries) {
    if (importMode && importMode !== defaultImportMode) {
      dictionaryModeOverrides[key] = importMode;
    }
  }

  return dictionaryModeOverrides;
};
