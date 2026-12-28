import type { SyncContent } from '@intlayer/types/contentRule';
import { SCRIPT_EXTENSION_EXPRESSION } from '../contentRules/resolveContentRules';
import { loadBabelParser } from '../utils/babelParser';
import {
  createJSONDocument,
  editJSONDocument,
  parseJSONDocument,
} from './jsonDocument';
import {
  createScriptDocument,
  editScriptDocument,
  parseScriptDocument,
} from './scriptDocument';

/** Locales a message file is read and written with. */
export type CatalogCodecContext = {
  /** Locale of the file. */
  locale: string;
  /** Source language of the messages. */
  defaultLocale: string;
};

/** Reads and writes the messages of a file, whatever their syntax. */
export type CatalogCodec = {
  /** @throws When the file is malformed. */
  parse: (fileContent: string, context: CatalogCodecContext) => SyncContent;
  /**
   * @param previousFileContent - Current source of the file, whose comments,
   * order and layout are kept.
   * @param previousContent - Messages of this source, needed when a script
   * computes a part of them.
   */
  serialize: (
    content: SyncContent,
    context: CatalogCodecContext,
    previousFileContent?: string,
    previousContent?: SyncContent
  ) => string;
};

const assertMessages = (content: unknown): SyncContent => {
  if (
    typeof content !== 'object' ||
    content === null ||
    Array.isArray(content)
  ) {
    throw new SyntaxError('Expected an object of messages');
  }

  return content as SyncContent;
};

const jsonCodec: CatalogCodec = {
  parse: (fileContent) => assertMessages(parseJSONDocument(fileContent)),
  serialize: (content, _context, previousFileContent) =>
    previousFileContent === undefined
      ? createJSONDocument(content)
      : editJSONDocument(previousFileContent, content),
};

/** The scripts are never run: only the messages written in them are read. */
const createScriptCodec = (filePath: string): CatalogCodec => ({
  parse: (fileContent) => assertMessages(parseScriptDocument(fileContent)),
  serialize: (content, _context, previousFileContent, previousContent) =>
    previousFileContent === undefined
      ? createScriptDocument(content, filePath)
      : editScriptDocument(previousFileContent, content, previousContent),
});

/**
 * Codec of a message file, from its extension. The parsers of the PO files and
 * of the scripts are only loaded when a project has some.
 */
export const getCatalogCodec = async (
  filePath: string
): Promise<CatalogCodec> => {
  if (SCRIPT_EXTENSION_EXPRESSION.test(filePath)) {
    await loadBabelParser();

    return createScriptCodec(filePath);
  }

  if (!filePath.endsWith('.po')) return jsonCodec;

  const { parsePO, serializePO } = await import('./portableObject/poFormat');

  return {
    parse: (fileContent, context) => parsePO(fileContent, context),
    serialize: (content, { locale, defaultLocale }, previousFileContent) =>
      serializePO(content, locale, {
        defaultLocale,
        previous: previousFileContent,
      }),
  };
};
