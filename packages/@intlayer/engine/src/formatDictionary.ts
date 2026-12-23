import { colorizeKey, logger, x } from '@intlayer/config/logger';
import {
  i18nextToIntlayerFormatter,
  icuToIntlayerFormatter,
  intlayerToI18nextFormatter,
  intlayerToICUFormatter,
  intlayerToPortableObjectFormatter,
  intlayerToVueI18nFormatter,
  portableObjectToIntlayerFormatter,
  validateContentSyntax,
  vueI18nToIntlayerFormatter,
  withComputedAttributes,
} from '@intlayer/core/messageFormat';
import type { Dictionary } from '@intlayer/types/dictionary';
import { decodeHTMLNodes } from './utils/decodeHTMLEntities';
import { formatPath } from './utils/formatter';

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
 * Checks the content of a dictionary against the v10 syntax (`$t`, `$md`…),
 * and logs each error with its content path and file.
 *
 * @returns Whether the content is valid.
 */
export const checkContentSyntax = (dictionary: Dictionary): boolean => {
  const errors = validateContentSyntax(dictionary.content, {
    onError: (error) => {
      logger(
        `${x} ${colorizeKey(dictionary.key)}${dictionary.filePath ? ` (${formatPath(dictionary.filePath)})` : ''}: ${error.message}`,
        { level: 'error' }
      );
    },
  });

  return errors.length === 0;
};

/** Declarations whose nodes are built by `insert()`, `html()`… */
const SCRIPT_DECLARATION_EXPRESSION = /\.[cm]?[jt]sx?$/i;

/**
 * Content in the intlayer format, with the entities of its `html()` nodes
 * decoded. Nodes written as data (JSON and YAML files, the CMS, the editor)
 * receive the attributes `insert()` and `html()` compute (`$fields`, `$tags`).
 */
const toIntlayerDictionary = (dictionary: Dictionary): Dictionary => {
  const intlayerDictionary = convertToIntlayerFormat(dictionary);
  const isScriptDeclaration =
    typeof intlayerDictionary.filePath === 'string' &&
    SCRIPT_DECLARATION_EXPRESSION.test(intlayerDictionary.filePath);
  const content = isScriptDeclaration
    ? intlayerDictionary.content
    : withComputedAttributes(intlayerDictionary.content);

  return {
    ...intlayerDictionary,
    content: decodeHTMLNodes(content),
  };
};

/**
 * Prepares a loaded dictionary for the rest of the pipeline: content in the
 * intlayer format, with the entities of its `html()` nodes decoded. Its syntax
 * errors (v9 `nodeType`, unknown `$` key…) are logged.
 */
export const formatDictionary = (dictionary: Dictionary): Dictionary => {
  const intlayerDictionary = toIntlayerDictionary(dictionary);

  checkContentSyntax(intlayerDictionary);

  return intlayerDictionary;
};

/**
 * Prepares loaded dictionaries, as {@link formatDictionary} does. A dictionary
 * whose content breaks the syntax is logged and left out: the others are
 * still built.
 */
export const formatDictionaries = async (
  dictionaries: Dictionary[]
): Promise<Dictionary[]> =>
  dictionaries.flatMap((dictionary) => {
    const intlayerDictionary = toIntlayerDictionary(dictionary);

    return checkContentSyntax(intlayerDictionary) ? [intlayerDictionary] : [];
  });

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
