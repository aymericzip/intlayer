import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { ComponentContext } from '@intlayer/ai';
import {
  colorizeNumber,
  colorizePath,
  getAppLogger,
} from '@intlayer/config/logger';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { REDACTED_SECRET, replaceSecrets } from './secrets';
import { stripCssClasses } from './stripCssClasses';

/**
 * Source characters kept per component (~8k tokens). The source is sent with
 * every translated chunk and locale, so larger files are truncated.
 */
export const MAX_COMPONENT_SOURCE_LENGTH = 30_000;

const TRUNCATION_MARKER = '\n/* … truncated */';

/**
 * Reads the component a compiler-extracted dictionary comes from, so the
 * translation can take into account where each string is displayed. CSS
 * classes are stripped (no context, many tokens) and secrets are redacted
 * before the code leaves the machine.
 *
 * @param dictionary - The dictionary to translate.
 * @param configuration - The Intlayer configuration.
 * @returns The component context, or `undefined` when the dictionary was not
 * extracted from a component or the component file can't be read.
 */
export const getComponentContext = async (
  dictionary: Dictionary,
  configuration: IntlayerConfig
): Promise<ComponentContext | undefined> => {
  const { componentFilePath } = dictionary;

  if (!componentFilePath) return undefined;

  let rawSourceCode: string;

  try {
    rawSourceCode = await readFile(
      resolve(configuration.system.baseDir, componentFilePath),
      'utf-8'
    );
  } catch {
    // Component moved or deleted since the extraction
    return undefined;
  }

  if (!rawSourceCode.trim()) return undefined;

  // Stripped before truncating, so more of the useful code fits
  const { text: sourceCode, secretCount } = replaceSecrets(
    stripCssClasses(rawSourceCode),
    () => REDACTED_SECRET
  );

  if (secretCount > 0) {
    getAppLogger(configuration)(
      `${colorizeNumber(secretCount)} secret(s) found in ${colorizePath(componentFilePath)} were redacted from the translation context. Move them out of the source code.`,
      { level: 'warn' }
    );
  }

  return {
    filePath: componentFilePath,
    sourceCode:
      sourceCode.length > MAX_COMPONENT_SOURCE_LENGTH
        ? `${sourceCode.slice(0, MAX_COMPONENT_SOURCE_LENGTH)}${TRUNCATION_MARKER}`
        : sourceCode,
  };
};
