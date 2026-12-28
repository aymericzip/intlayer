import {
  getMultilingualDictionary,
  getPerLocaleDictionary,
} from '@intlayer/core/plugins';
import type { Locale } from '@intlayer/types/allLocales';
import type { Dictionary, MessageFileFormat } from '@intlayer/types/dictionary';
import {
  CATALOG_EXTENSION_EXPRESSION,
  SCRIPT_EXTENSION_EXPRESSION,
} from '../contentRules/resolveContentRules';
import { applyCatalogUpdate } from './applyCatalogUpdate';
import { getCatalogCodec } from './catalogCodec';

export type RenderMessageFileOptions = {
  /** Path of the file, whose extension tells how it is written. */
  filePath: string;
  /** Current source of the file, `undefined` for a new one. */
  fileContent?: string;
  /** Source language of the messages. */
  defaultLocale: string;
};

/** Whether a path has the extension of a message file. */
export const isMessageFilePath = (filePath: string): boolean =>
  CATALOG_EXTENSION_EXPRESSION.test(filePath) ||
  SCRIPT_EXTENSION_EXPRESSION.test(filePath);

/**
 * Renders the new source of a message file from one of its dictionaries,
 * without touching the file system. The rest of the file is left as it is.
 *
 * @param dictionary - Dictionary holding the locale of the file.
 * @param format - How the file holds the dictionary.
 * @throws When the file is malformed, or cannot hold the content.
 */
export const renderMessageFile = async (
  dictionary: Pick<Dictionary, 'key' | 'content'> & { locale: Locale },
  format: MessageFileFormat,
  { filePath, fileContent, defaultLocale }: RenderMessageFileOptions
): Promise<string> => {
  const { key, locale } = dictionary;
  const codec = await getCatalogCodec(filePath);
  const context = { locale, defaultLocale };

  const messages = applyCatalogUpdate(
    fileContent === undefined ? {} : codec.parse(fileContent, context),
    {
      key,
      content: getPerLocaleDictionary(
        getMultilingualDictionary(dictionary as Dictionary),
        locale
      ).content,
    },
    format,
    false,
    format
  );

  return codec.serialize(messages, context, fileContent);
};
