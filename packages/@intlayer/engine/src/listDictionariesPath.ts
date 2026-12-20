import { stat } from 'node:fs/promises';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';
import { listCatalogFiles } from './catalog/listCatalogFiles';
import {
  getContentSources,
  listContentDeclarations,
} from './contentRules/contentSources';
import { resolveContentRules } from './contentRules/resolveContentRules';

/**
 * List all dictionaries absolute paths in the project
 * @param configuration - The configuration object
 * @returns An array of dictionary paths
 */
export const listDictionaries = async (
  configuration: IntlayerConfig
): Promise<string[]> => {
  const { baseDir } = configuration.system;
  const rules = await resolveContentRules(configuration);

  return await listContentDeclarations(getContentSources(rules, baseDir), {
    baseDir,
    excludedPath: configuration.system?.excludedPath ?? EXCLUDED_PATHS,
  });
};

/**
 * Lists every content file of the project: content declarations and message
 * files, as absolute paths.
 */
export const listContentFiles = async (
  configuration: IntlayerConfig
): Promise<string[]> => {
  const [declarationPaths, catalogFiles] = await Promise.all([
    listDictionaries(configuration),
    listCatalogFiles(configuration),
  ]);

  return [
    ...new Set([
      ...declarationPaths,
      ...catalogFiles.map(({ filePath }) => filePath),
    ]),
  ];
};

export const listDictionariesWithStats = async (
  configuration: IntlayerConfig
) => {
  const files = await listDictionaries(configuration);

  return Promise.all(
    files.map(async (file) => ({ path: file, stats: await stat(file) }))
  );
};
