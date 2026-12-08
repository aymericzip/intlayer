import type { IntlayerConfig } from '@intlayer/types';
import { languages, RelativePattern, type TextDocument, Uri } from 'vscode';

/**
 * Whether a glob, relative to the directory, matches the document. Uses the
 * VS Code glob engine, as `workspace.findFiles` in the extract command.
 */
const matchesRelativePattern = (
  document: TextDocument,
  directory: string,
  pattern: string
): boolean =>
  languages.match(
    { pattern: new RelativePattern(Uri.file(directory), pattern) },
    document
  ) > 0;

/**
 * Whether the document is a source file of the project: inside a
 * `content.codeDir` and not matched by `content.excludedPath` (build output,
 * test files…). Exclusions apply below the code directory, so a `codeDir`
 * inside e.g. `node_modules` still counts.
 */
export const isDocumentInCodeDir = (
  document: TextDocument,
  configuration: IntlayerConfig
): boolean => {
  const { codeDir, excludedPath } = configuration.content;

  return codeDir.some(
    (directory) =>
      matchesRelativePattern(document, directory, '**') &&
      !excludedPath.some((pattern) =>
        matchesRelativePattern(document, directory, pattern)
      )
  );
};
