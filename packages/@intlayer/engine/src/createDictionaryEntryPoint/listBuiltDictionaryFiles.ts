import { mkdir } from 'node:fs/promises';
import { basename } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import fg from 'fast-glob';
import { getKeysPendingRemoval } from '../utils/dictionaryArtifacts';

/**
 * Lists the files a build wrote for each dictionary (`{key}{extension}`), for
 * the entry points of `mainDir` to import them. Sorted, so an entry point does
 * not depend on the file system.
 *
 * @param directory - Absolute path of the directory holding the files.
 * @param extension - Extension of the files, dot included.
 * @param configuration - The resolved Intlayer configuration.
 * @param excludeKeys - Keys to leave out, besides those being removed.
 */
export const listBuiltDictionaryFiles = async (
  directory: string,
  extension: '.json' | '.cjs' | '.mjs',
  configuration: IntlayerConfig,
  excludeKeys: string[] = []
): Promise<string[]> => {
  await mkdir(configuration.system.mainDir, { recursive: true });

  const excludedKeys = new Set([
    ...excludeKeys,
    ...getKeysPendingRemoval(configuration),
  ]);
  const filePaths = await fg(
    `${fg.convertPathToPattern(directory)}/*${extension}`
  );

  return filePaths
    .filter((filePath) => !excludedKeys.has(basename(filePath, extension)))
    .sort();
};
