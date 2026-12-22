import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { getAppLogger, logger } from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { runFormatCommand } from '../detectFormatCommand';
import { getContentDeclarationFileTemplate } from '../getContentDeclarationFileTemplate/getContentDeclarationFileTemplate';
import {
  type Extension,
  getFormatFromExtension,
} from '../utils/getFormatFromExtension';
import { writeFileIfChanged } from '../writeFileIfChanged';
import { transformJSFile } from './transformJSFile';

/**
 * Updates a JavaScript/TypeScript file based on the provided JSON instructions.
 * It targets a specific dictionary object within the file (identified by its 'key' property)
 * and updates its 'content' entries. Currently, it focuses on modifying arguments
 * of 't' (translation) function calls.
 */
export const writeJSFile = async (
  filePath: string,
  dictionary: Dictionary,
  configuration: IntlayerConfig,
  skipFormat = false
): Promise<void> => {
  const mergedDictionary = {
    ...configuration.dictionary,
    ...dictionary,
  };

  const appLogger = getAppLogger(configuration);
  const tempDir = configuration.system?.tempDir;

  // Check if the file exist
  if (!existsSync(filePath)) {
    const fileExtension = extname(filePath) as Extension;

    const format = getFormatFromExtension(fileExtension);

    appLogger('File does not exist, creating it', {
      isVerbose: true,
    });
    // Only the dictionary's own metadata: the config-level defaults
    // (`fill`, `importMode`…) apply on their own and must not be duplicated.
    const template = await getContentDeclarationFileTemplate(
      mergedDictionary.key,
      format,
      // Filter out undefined values
      Object.fromEntries(
        Object.entries({
          id: dictionary.id,
          locale: dictionary.locale,
          filled: dictionary.filled,
          fill: dictionary.fill,
          description: dictionary.description,
          title: dictionary.title,
          tags: dictionary.tags,
          version: dictionary.version,
          priority: dictionary.priority,
          importMode: dictionary.importMode,
        }).filter(([, value]) => value !== undefined)
      )
    );

    await writeFileIfChanged(filePath, template, { tempDir });
  }

  let fileContent = await readFile(filePath, 'utf-8');

  if (fileContent === '') {
    const format = getFormatFromExtension(extname(filePath) as Extension);

    fileContent = await getContentDeclarationFileTemplate(
      mergedDictionary.key,
      format,
      {}
    );
  }

  const finalCode = await transformJSFile(
    fileContent,
    dictionary,
    dictionary.locale as any
  );

  // Write the modified code back to the file
  try {
    await writeFileIfChanged(filePath, finalCode, { tempDir });
    logger(`Successfully updated ${filePath}`, {
      level: 'info',
      isVerbose: true,
    });
  } catch (error) {
    const err = error as Error;
    logger(`Failed to write updated file: ${filePath}`, {
      level: 'error',
    });
    throw new Error(`Failed to write updated file ${filePath}: ${err.message}`);
  }

  if (!skipFormat) runFormatCommand(filePath, configuration);
};
