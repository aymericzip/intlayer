import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getConfiguration } from '@intlayer/config/node';
import { parallelize } from '@intlayer/config/utils';
import type { DatabaseFunctionDeclaration } from '../databaseFunctions/readDatabaseFunctions';
import { writeFileIfChanged } from '../writeFileIfChanged';
import { generateDictionaryListContent } from './generateDictionaryListContent';
import { getBuiltDictionariesPath } from './getBuiltDictionariesPath';
import { getBuiltDynamicDictionariesPath } from './getBuiltDynamicDictionariesPath';
import { getBuiltFetchDictionariesPath } from './getBuiltFetchDictionariesPath';
import { getBuiltRemoteDictionariesPath } from './getBuiltRemoteDictionariesPath';
import { getBuiltUnmergedDictionariesPath } from './getBuiltUnmergedDictionariesPath';
import { writeDatabaseEntries } from './writeDatabaseEntries';
import { writeFlags } from './writeFlags';

const writeDictionaryFiles = async (
  paths: Promise<string[]>,
  fileName: string,
  importType: 'json' | 'javascript',
  functionName: string,
  format: 'cjs' | 'esm',
  configuration = getConfiguration()
) => {
  const resolvedPath = await paths;

  const content = generateDictionaryListContent(
    resolvedPath,
    functionName,
    importType,
    format,
    configuration
  );
  const extension = format === 'cjs' ? 'cjs' : 'mjs';

  const { mainDir } = configuration.system;

  await writeFileIfChanged(
    resolve(mainDir, `${fileName}.${extension}`),
    content
  );
};

export type CreateDictionaryEntryPointOptions = {
  formats?: ('cjs' | 'esm')[];
  excludeKeys?: string[];
  /** Functions of the `.db` files. Default: searched. */
  databaseFunctions?: DatabaseFunctionDeclaration[];
};

/**
 * This function generates a list of dictionaries in the main directory
 */
export const createDictionaryEntryPoint = async (
  configuration = getConfiguration(),
  options: CreateDictionaryEntryPointOptions = {}
) => {
  const { formats, excludeKeys = [], databaseFunctions } = options;
  const outputFormats = formats ?? configuration.system.outputFormat;
  const { mainDir } = configuration.system;

  await mkdir(mainDir, { recursive: true });

  const writeOperations = [
    ...outputFormats.map(
      (format) =>
        ({
          paths: getBuiltDictionariesPath(configuration, excludeKeys),
          importType: 'json',
          functionName: 'getDictionaries',
          fileName: 'dictionaries' as const,
          format,
        }) as const
    ),
    ...outputFormats.map(
      (format) =>
        ({
          paths: getBuiltUnmergedDictionariesPath(configuration, excludeKeys),
          importType: 'json',
          functionName: 'getUnmergedDictionaries',
          fileName: 'unmerged_dictionaries' as const,
          format,
        }) as const
    ),
    ...outputFormats.map(
      (format) =>
        ({
          paths: getBuiltDynamicDictionariesPath(
            configuration,
            format,
            excludeKeys
          ),
          importType: 'javascript',
          functionName: 'getDynamicDictionaries',
          fileName: 'dynamic_dictionaries' as const,
          format,
        }) as const
    ),
    ...outputFormats.map(
      (format) =>
        ({
          paths: getBuiltFetchDictionariesPath(
            configuration,
            format,
            excludeKeys
          ),
          importType: 'javascript',
          functionName: 'getFetchDictionaries',
          fileName: 'fetch_dictionaries' as const,
          format,
        }) as const
    ),
    ...outputFormats.map(
      (format) =>
        ({
          paths: getBuiltRemoteDictionariesPath(configuration, excludeKeys),
          importType: 'json',
          functionName: 'getRemoteDictionaries',
          fileName: 'remote_dictionaries' as const,
          format,
        }) as const
    ),
  ];

  await parallelize(
    writeOperations,
    async ({ paths, fileName, format, functionName, importType }) =>
      await writeDictionaryFiles(
        paths,
        fileName,
        importType,
        functionName,
        format,
        configuration
      )
  );

  // Tables and functions of Intlayer Database, next to the dictionaries
  await writeDatabaseEntries(configuration, outputFormats, databaseFunctions);

  // Current feature flag values and their entry
  await writeFlags(configuration, { formats: outputFormats });
};
