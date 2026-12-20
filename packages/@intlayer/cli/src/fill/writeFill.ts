import { relative, resolve } from 'node:path';
import { colorizeKey, getAppLogger } from '@intlayer/config/logger';
import { normalizePath } from '@intlayer/config/utils';
import { writeContentDeclaration } from '@intlayer/engine/build';
import type { TranslationFile } from '@intlayer/engine/contentRules';
import { formatLocale, formatPath } from '@intlayer/engine/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getAvailableLocalesInDictionary } from './getAvailableLocalesInDictionary';

/**
 * Writes the translations of a dictionary to their files.
 *
 * @param dictionary - Source dictionary, its translations included.
 * @param translationFiles - Files of `getTranslationFiles`.
 * @param outputLocales - Locales a multilingual file receives.
 * @returns Whether a file was written.
 */
export const writeFill = async (
  dictionary: Dictionary,
  translationFiles: TranslationFile[],
  outputLocales: Locale[],
  configuration: IntlayerConfig
): Promise<boolean> => {
  const appLogger = getAppLogger(configuration);
  const { baseDir } = configuration.system;
  const { fill: _fill, ...translatedDictionary } = dictionary;

  const sourceFilePath =
    dictionary.filePath && resolve(baseDir, dictionary.filePath);
  const availableLocales = getAvailableLocalesInDictionary(dictionary);
  // The AI may have left a locale out: its file must not be created empty
  const writtenFiles = translationFiles.filter(({ locales }) =>
    locales.some((locale) => availableLocales.includes(locale))
  );

  if (writtenFiles.length === 0) {
    appLogger(
      `No translations available for dictionary '${colorizeKey(dictionary.key)}'`
    );

    return false;
  }

  for (const { filePath, locales, isPerLocale } of writtenFiles) {
    if (filePath === sourceFilePath) {
      await writeContentDeclaration(dictionary, configuration);

      appLogger(
        `Translations of '${colorizeKey(dictionary.key)}' written to ${formatPath(filePath)}`
      );
      continue;
    }

    const relativeFilePath = normalizePath(relative(baseDir, filePath));

    await writeContentDeclaration(
      {
        ...translatedDictionary,
        filled: true,
        locale: isPerLocale ? locales[0] : undefined,
        localId: `${dictionary.key}::local::${relativeFilePath}`,
        filePath: relativeFilePath,
      },
      configuration,
      { localeList: isPerLocale ? locales : outputLocales }
    );

    appLogger(
      `Translations of '${colorizeKey(dictionary.key)}' written to ${formatPath(filePath)}${isPerLocale ? ` for locale ${formatLocale(locales[0]!)}` : ''}`
    );
  }

  return true;
};
