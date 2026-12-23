import { mkdir } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getCatalogFile } from '../catalog/listCatalogFiles';
import { loadCatalogDictionaries } from '../catalog/loadCatalogDictionaries';
import { resolveContentRules } from '../contentRules/resolveContentRules';
import { warnV9ContentFiles } from '../contentSyntaxMigration/v9ContentReadLayer';
import { formatDictionaries } from '../formatDictionary';
import {
  type LoadContentDeclarationOptions,
  loadContentDeclarations,
} from './loadContentDeclaration';

/**
 * Loads the dictionaries of content files: one per content declaration, and
 * as many as a message file holds.
 */
export const loadLocalDictionaries = async (
  contentDeclarationsPaths: string[] | string,
  configuration: IntlayerConfig,
  options?: Pick<LoadContentDeclarationOptions, 'onUnreadable'>
): Promise<Dictionary[]> => {
  const { system } = configuration;
  const { dictionariesDir, baseDir } = system;

  if (typeof contentDeclarationsPaths === 'string') {
    contentDeclarationsPaths = [contentDeclarationsPaths];
  }

  // Create the dictionaries folder if it doesn't exist
  await mkdir(resolve(dictionariesDir), { recursive: true });

  const result: Dictionary[] = [];
  const rules = await resolveContentRules(configuration);

  for await (const contentDeclarationPath of contentDeclarationsPaths) {
    const catalogFile = getCatalogFile(
      contentDeclarationPath,
      rules,
      configuration
    );

    if (catalogFile) {
      result.push(
        ...(await loadCatalogDictionaries(
          configuration,
          [catalogFile],
          options
        ))
      );
      continue;
    }

    const dictionary = await loadContentDeclarations(
      [contentDeclarationPath],
      configuration,
      undefined,
      options
    );

    // POSIX separators: `filePath` is shared with the CMS and other machines
    const relativeFilePath = normalizePath(
      relative(baseDir, contentDeclarationPath)
    );

    const firstDict = dictionary[0];
    if (!firstDict) continue;

    const dictionaryWithPath: Dictionary = {
      ...firstDict,
      filePath: relativeFilePath,
    };

    result.push(dictionaryWithPath);
  }

  warnV9ContentFiles(configuration);

  return formatDictionaries(result);
};
