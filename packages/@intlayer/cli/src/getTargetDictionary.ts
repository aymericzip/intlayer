import { isAbsolute, join, relative, resolve } from 'node:path';
import {
  type GetConfigurationOptions,
  getConfiguration,
} from '@intlayer/config/node';
import { normalizePath } from '@intlayer/config/utils';
import { type ListGitFilesOptions, listGitFiles } from '@intlayer/engine/cli';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { Dictionary } from '@intlayer/types/dictionary';

export const ensureArray = <T>(value: T | T[]): T[] => [value].flat() as T[];

// Arguments for the fill function
export type GetTargetDictionaryOptions = {
  file?: string | string[];
  keys?: string | string[];
  excludedKeys?: string | string[];
  filter?: (entry: Dictionary) => boolean; // DictionaryEntry needs to be defined
  pathFilter?: string | string[];
  gitOptions?: ListGitFilesOptions;
  configOptions?: GetConfigurationOptions;
};

export const getTargetUnmergedDictionaries = async (
  options?: GetTargetDictionaryOptions
): Promise<Dictionary[]> => {
  const configuration = getConfiguration(options?.configOptions);

  const { baseDir } = configuration.system;

  const unmergedDictionariesRecord = getUnmergedDictionaries(configuration);
  let result = Object.values(unmergedDictionariesRecord).flat();

  // 1. if filePath not defined, list all content declaration files based on unmerged dictionaries list
  if (typeof options?.file !== 'undefined') {
    const fileArray = ensureArray(options?.file);
    // POSIX separators, as stored in `filePath`; `isAbsolute` covers `C:\`
    const relativeFilePaths = fileArray.map((file) =>
      normalizePath(
        isAbsolute(file) ? relative(baseDir, file) : join('./', file)
      )
    );

    result = result.filter(
      (dict) =>
        dict.filePath &&
        relativeFilePaths.includes(normalizePath(dict.filePath))
    );
  }

  if (typeof options?.keys !== 'undefined') {
    result = result.filter((dict) =>
      ensureArray(options?.keys)?.includes(dict.key)
    );
  }

  if (typeof options?.excludedKeys !== 'undefined') {
    result = result.filter(
      (dict) => !ensureArray(options?.excludedKeys)?.includes(dict.key)
    );
  }

  if (typeof options?.pathFilter !== 'undefined') {
    const pathFilter = ensureArray(options.pathFilter).map(normalizePath);

    result = result.filter((dict) =>
      pathFilter.includes(normalizePath(dict.filePath ?? ''))
    );
  }

  if (typeof options?.filter !== 'undefined') {
    result = result.filter(options?.filter);
  }

  const gitOptions = options?.gitOptions;
  if (gitOptions) {
    const gitChangedFiles = await listGitFiles({
      ...gitOptions,
      absolute: true,
    });

    if (gitChangedFiles) {
      // Absolute, as the git root may be above the project
      const changedFilePaths = new Set(gitChangedFiles.map(normalizePath));

      const isChanged = (path?: string): boolean =>
        !!path && changedFilePaths.has(normalizePath(resolve(baseDir, path)));

      // An edited component changes the content the compiler extracts from it,
      // even when the generated declaration is not committed
      result = result.filter(
        ({ filePath, componentFilePath }) =>
          isChanged(filePath) || isChanged(componentFilePath)
      );
    }
  }

  return result;
};
