import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import { extractScriptContent } from './extractScript';
import { parseText } from './oxcUtils';
import { uriToPath } from './uriToPath';

/** The part of an open document the reader needs. */
type OpenDocument = { uri: string; getText: () => string };

/** Reads project files as the editor shows them, unsaved edits included. */
export type SourceReader = {
  /** Text of a file, `null` when it cannot be read. */
  readText: (filePath: string) => Promise<string | null>;
  /**
   * Text of a source file to analyse. While an open document has a syntax
   * error, its last saved version is read: a half-typed line must not make
   * every usage of the file disappear.
   */
  readSource: (filePath: string) => Promise<string | null>;
};

/** Editors may write a Windows drive letter in either case. */
const toPathKey = (filePath: string): string =>
  normalizePath(filePath).replace(/^[A-Z]:/, (drive) => drive.toLowerCase());

/** Text of a file as editors hold it: without its byte order mark. */
const readFromDisk = async (filePath: string): Promise<string | null> => {
  try {
    return (await readFile(filePath, 'utf-8')).replace(/^\uFEFF/, '');
  } catch {
    return null;
  }
};

/**
 * Create a reader over the documents currently open. Short-lived: create one
 * per request.
 */
export const createSourceReader = (
  openDocuments: Iterable<OpenDocument>
): SourceReader => {
  const documentsByPath = new Map(
    [...openDocuments].map(
      (document) => [toPathKey(uriToPath(document.uri)), document] as const
    )
  );
  const readOpenDocument = (filePath: string): string | undefined =>
    documentsByPath.get(toPathKey(filePath))?.getText();

  return {
    readText: async (filePath) =>
      readOpenDocument(filePath) ?? (await readFromDisk(filePath)),
    readSource: async (filePath) => {
      const openText = readOpenDocument(filePath);

      if (openText === undefined) return readFromDisk(filePath);

      const isParsable = parseText(
        extractScriptContent(openText, extname(filePath).toLowerCase())
      );

      return isParsable ? openText : await readFromDisk(filePath);
    },
  };
};
