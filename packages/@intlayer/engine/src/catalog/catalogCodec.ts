import type { SyncContent } from '@intlayer/types/contentRule';
import {
  createJSONDocument,
  editJSONDocument,
  parseJSONDocument,
} from './jsonDocument';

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
   */
  serialize: (
    content: SyncContent,
    context: CatalogCodecContext,
    previousFileContent?: string
  ) => string;
};

const jsonCodec: CatalogCodec = {
  parse: (fileContent) => {
    const content = parseJSONDocument(fileContent);

    if (
      typeof content !== 'object' ||
      content === null ||
      Array.isArray(content)
    ) {
      throw new SyntaxError('Expected an object of messages');
    }

    return content as SyncContent;
  },
  serialize: (content, _context, previousFileContent) =>
    previousFileContent === undefined
      ? createJSONDocument(content)
      : editJSONDocument(previousFileContent, content),
};

/**
 * Codec of a message file, from its extension. The PO one is only loaded
 * when a project has PO files.
 */
export const getCatalogCodec = async (
  filePath: string
): Promise<CatalogCodec> => {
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
