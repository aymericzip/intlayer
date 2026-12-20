import {
  i18nextToIntlayerFormatter,
  icuToIntlayerFormatter,
  intlayerToI18nextFormatter,
  intlayerToICUFormatter,
  intlayerToPortableObjectFormatter,
  intlayerToVueI18nFormatter,
  portableObjectToIntlayerFormatter,
  vueI18nToIntlayerFormatter,
} from '@intlayer/core/messageFormat';
import type { Dictionary } from '@intlayer/types/dictionary';
import { decodeHTMLNodes } from './utils/decodeHTMLEntities';

/**
 * Converts the content of a dictionary to the intlayer format.
 */
const convertToIntlayerFormat = (dictionary: Dictionary): Dictionary => {
  if (dictionary.format === 'icu') {
    return {
      ...dictionary,
      format: 'intlayer',
      content: icuToIntlayerFormatter(dictionary.content),
    };
  }

  if (dictionary.format === 'i18next') {
    return {
      ...dictionary,
      format: 'intlayer',
      content: i18nextToIntlayerFormatter(dictionary.content),
    };
  }

  if (dictionary.format === 'vue-i18n') {
    return {
      ...dictionary,
      format: 'intlayer',
      content: vueI18nToIntlayerFormatter(dictionary.content),
    };
  }

  if (dictionary.format === 'po') {
    return {
      ...dictionary,
      format: 'intlayer',
      content: portableObjectToIntlayerFormatter(dictionary.content),
    };
  }

  return dictionary;
};

/**
 * Prepares a loaded dictionary for the rest of the pipeline: content in the
 * intlayer format, with the entities of its `html()` nodes decoded.
 */
export const formatDictionary = (dictionary: Dictionary): Dictionary => {
  const intlayerDictionary = convertToIntlayerFormat(dictionary);

  return {
    ...intlayerDictionary,
    content: decodeHTMLNodes(intlayerDictionary.content),
  };
};

export const formatDictionaries = async (
  dictionaries: Dictionary[]
): Promise<Dictionary[]> => Promise.all(dictionaries.map(formatDictionary));

type FormatDictionaryOutputOptions = {
  /**
   * Whether the tags of a text are quoted in ICU, as the libraries parse them.
   * Default: `true`.
   */
  shouldEscapeTags?: boolean;
};

/**
 * Converts Intlayer content to a message format.
 *
 * @param dictionary - Content in the Intlayer form: its strings are texts,
 * and their syntax characters are escaped.
 */
export const formatDictionaryOutput = (
  dictionary: Dictionary,
  format: Dictionary['format'],
  { shouldEscapeTags = true }: FormatDictionaryOutputOptions = {}
) => {
  if (format === 'icu') {
    return {
      ...dictionary,
      format: 'icu',
      content: intlayerToICUFormatter(dictionary.content, {
        shouldEscapeText: true,
        shouldEscapeTags,
      }),
    };
  }

  if (format === 'i18next') {
    return {
      ...dictionary,
      format: 'i18next',
      content: intlayerToI18nextFormatter(dictionary.content),
    };
  }

  if (format === 'vue-i18n') {
    return {
      ...dictionary,
      format: 'vue-i18n',
      content: intlayerToVueI18nFormatter(dictionary.content, {
        shouldEscapeText: true,
      }),
    };
  }

  if (format === 'po') {
    return {
      ...dictionary,
      format: 'po',
      content: intlayerToPortableObjectFormatter(dictionary.content),
    };
  }

  return dictionary;
};

export const formatDictionariesOutput = (
  dictionaries: Dictionary[],
  format: Dictionary['format']
) =>
  dictionaries.map((dictionary) => formatDictionaryOutput(dictionary, format));
