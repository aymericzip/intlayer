import { readFile } from 'node:fs/promises';
import { listProjectSourceFiles } from '../utils/findUsages';
import {
  getAllCachedUnmergedDictionaries,
  getCachedConfig,
} from '../utils/intlayerCache';
import type { DictionaryNode, Project } from './dictionaryExplorer';
import {
  collectDictionariesNestedKeys,
  collectQuotedNames,
  isTraceableKey,
} from './dictionaryReferences';

const FILE_READ_CONCURRENCY = 32;

/**
 * Dictionaries that no source file names and no other dictionary nests. A key
 * merely quoted somewhere counts as used: a used dictionary is never listed.
 */
export const findUnusedDictionaries = async ({
  dictionaries,
  projectDir,
}: Project): Promise<DictionaryNode[]> => {
  const configuration = await getCachedConfig(projectDir);

  // The components then keep their raw texts, and never name a dictionary
  if (
    configuration.compiler?.enabled &&
    !configuration.compiler?.saveComponents
  ) {
    return [];
  }

  const usedKeys = new Set(
    collectDictionariesNestedKeys(
      await getAllCachedUnmergedDictionaries(configuration)
    )
  );
  const filePaths = (await listProjectSourceFiles(projectDir)).map(
    ({ fsPath }) => fsPath
  );

  for (
    let index = 0;
    index < filePaths.length;
    index += FILE_READ_CONCURRENCY
  ) {
    await Promise.all(
      filePaths
        .slice(index, index + FILE_READ_CONCURRENCY)
        .map(async (filePath) => {
          const text = await readFile(filePath, 'utf8').catch(() => '');

          for (const name of collectQuotedNames(text)) usedKeys.add(name);
        })
    );
  }

  return dictionaries.filter(
    ({ key, filePaths: declarationPaths }) =>
      declarationPaths.length > 0 && isTraceableKey(key) && !usedKeys.has(key)
  );
};
