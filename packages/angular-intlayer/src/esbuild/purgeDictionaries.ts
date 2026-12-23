import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  analyzeProjectFieldUsage,
  type CompiledDictionaryJson,
  getPurgePluginOptions,
  type PruneContext,
  purgeCompiledDictionary,
} from '@intlayer/babel';
import type { CallerDescriptor } from '@intlayer/config/callers';
import * as ANSIColors from '@intlayer/config/colors';
import { DYNAMIC_DICTIONARIES_JSON_SUBDIR } from '@intlayer/config/defaultValues';
import {
  colorize,
  colorizeKey,
  colorizeNumber,
  getAppLogger,
} from '@intlayer/config/logger';
import type { GetConfigurationOptions } from '@intlayer/config/node';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

/** Kind of a compiled dictionary file, by the directory it is written to. */
export const getDictionaryFileKind = (
  filePath: string,
  configuration: IntlayerConfig
): 'static' | 'dynamic' | undefined => {
  const posixFilePath = normalizePath(filePath);
  const staticDirectory = normalizePath(configuration.system.dictionariesDir);
  const dynamicJsonDirectory = normalizePath(
    join(
      configuration.system.dynamicDictionariesDir,
      DYNAMIC_DICTIONARIES_JSON_SUBDIR
    )
  );

  if (posixFilePath.startsWith(`${staticDirectory}/`)) return 'static';
  if (posixFilePath.startsWith(`${dynamicJsonDirectory}/`)) return 'dynamic';
  return undefined;
};

export type DictionaryPurgeOptions = {
  configOptions?: GetConfigurationOptions;
  /** Callers of a compat adapter, so the analysis sees their reads. */
  compatCallers?: CallerDescriptor[];
};

/** Field-usage analysis shared by the browser and server builds. */
export type DictionaryPurge = {
  /** Drops the analysis, so the next dictionary load runs it again. */
  invalidate: () => void;
  /**
   * Returns the JSON of a compiled dictionary file without the fields no
   * source file reads, or `undefined` to load the file as is.
   */
  purgeDictionaryFile: (filePath: string) => Promise<string | undefined>;
};

/**
 * Removes unused dictionary fields from an esbuild build, the way
 * vite-intlayer does for Vite: the `@intlayer/babel` analysis lists the
 * fields each dictionary is read with, then every compiled dictionary is
 * pruned as it is loaded. The files on disk are left untouched, so a later
 * dev server still gets complete dictionaries.
 *
 * Fields are not renamed (`build.minify`): that would need the component
 * sources rewritten too.
 */
export const createDictionaryPurge = (
  configuration: IntlayerConfig,
  getDictionaries: () => Dictionary[],
  options?: DictionaryPurgeOptions
): DictionaryPurge => {
  const appLogger = getAppLogger(configuration);
  let pruneContext: PruneContext | null = null;
  const prunedFieldsCountPerDictionary = new Map<string, number>();

  const getPruneContext = (): PruneContext => {
    if (!pruneContext) {
      pruneContext = analyzeProjectFieldUsage(
        getPurgePluginOptions({
          configOptions: {
            baseDir: configuration.system.baseDir,
            ...options?.configOptions,
          },
          dictionaries: getDictionaries(),
          compatCallers: options?.compatCallers,
        })
      );

      appLogger(
        `Dictionary purge unused keys ${colorize('enabled', ANSIColors.GREEN)}`
      );
    }

    return pruneContext;
  };

  return {
    invalidate: () => {
      pruneContext = null;
      prunedFieldsCountPerDictionary.clear();
    },

    purgeDictionaryFile: async (filePath) => {
      const dictionaryKind = getDictionaryFileKind(filePath, configuration);
      if (!dictionaryKind) return undefined;

      let dictionary: CompiledDictionaryJson;

      try {
        dictionary = JSON.parse(await readFile(filePath, 'utf-8'));
      } catch {
        return undefined;
      }

      if (!dictionary.key) return undefined;

      const purgeResult = purgeCompiledDictionary(
        dictionary,
        dictionaryKind,
        getPruneContext()
      );

      if (purgeResult.status !== 'pruned') return undefined;

      const { removedFieldNames } = purgeResult;

      if (
        removedFieldNames.length > 0 &&
        !prunedFieldsCountPerDictionary.has(dictionary.key)
      ) {
        prunedFieldsCountPerDictionary.set(
          dictionary.key,
          removedFieldNames.length
        );
        appLogger(
          [
            'Pruned',
            colorizeNumber(removedFieldNames.length),
            `unused field${removedFieldNames.length === 1 ? '' : 's'} from`,
            colorizeKey(dictionary.key),
          ],
          { isVerbose: true }
        );
      }

      return JSON.stringify(purgeResult.dictionary);
    },
  };
};
