import { isAbsolute, relative } from 'node:path';
import { isComponentExcluded } from '@intlayer/engine/contentRules';
import type { IntlayerConfig } from '@intlayer/types';
import type { TextDocument } from 'vscode';

/** Whether a file lies inside a directory. */
const isInsideDirectory = (filePath: string, directory: string): boolean => {
  const relativePath = relative(directory, filePath);

  return (
    relativePath !== '' &&
    !relativePath.startsWith('..') &&
    !isAbsolute(relativePath)
  );
};

/**
 * Whether the document is a source file of the project: inside the project or
 * the directory a `code` pattern starts from, and kept by the most precise
 * rule matching it, as `intlayer extract` decides. A broader rule does not
 * take back what a closer one leaves out.
 */
export const isDocumentInCodeDir = (
  document: Pick<TextDocument, 'uri'>,
  configuration: IntlayerConfig
): boolean => {
  const filePath = document.uri.fsPath;

  return (
    configuration.content.codeDirectories.some((directory) =>
      isInsideDirectory(filePath, directory)
    ) && !isComponentExcluded(filePath, configuration)
  );
};
