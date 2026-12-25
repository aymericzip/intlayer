import {
  type CompilerTextField,
  collectCompilerTextFields,
  findCompilerTextAtOffset,
  toComponentFilePath,
  type UsageTarget,
} from '@intlayer/lsp/utils';
import type { Position, TextDocument } from 'vscode';
import {
  getAllCachedUnmergedDictionaries,
  getCachedConfig,
} from './intlayerCache';

/**
 * Source-locale text fields of the dictionaries the compiler extracted from
 * `document`, i.e. whose `componentFilePath` is this document.
 */
export const getDocumentCompilerTextFields = async (
  document: Pick<TextDocument, 'uri'>,
  projectDir: string
): Promise<CompilerTextField[]> => {
  const configuration = await getCachedConfig(projectDir);
  const filePath = document.uri.fsPath;
  // An Angular `templateUrl` file is extracted under its class file
  const componentFilePaths = new Set(
    [
      filePath,
      ...(filePath.endsWith('.html')
        ? [filePath.replace(/\.html$/, '.ts')]
        : []),
    ].map((path) => toComponentFilePath(configuration.system.baseDir, path))
  );
  const dictionaries = (
    await getAllCachedUnmergedDictionaries(configuration)
  ).filter(
    (dictionary) =>
      dictionary.componentFilePath !== undefined &&
      componentFilePaths.has(dictionary.componentFilePath)
  );

  return collectCompilerTextFields(
    dictionaries,
    configuration.internationalization.defaultLocale
  );
};

/**
 * The compiler-extracted string under the cursor (`compiler.saveComponents:
 * false` leaves the raw text in the component), as a usage target. Matched by
 * the source-locale text of the dictionaries whose `componentFilePath` is this
 * document, so it works in templates (Vue, Svelte, Astro) as well as in JSX.
 */
export const findCompilerTextTarget = async (
  document: TextDocument,
  position: Position,
  projectDir: string
): Promise<UsageTarget | null> => {
  const fields = await getDocumentCompilerTextFields(document, projectDir);

  if (fields.length === 0) return null;

  const match = findCompilerTextAtOffset(
    document.getText(),
    document.offsetAt(position),
    fields
  );

  return match
    ? {
        dictionaryKey: match.field.dictionaryKey,
        fieldPath: match.field.fieldPath,
      }
    : null;
};
