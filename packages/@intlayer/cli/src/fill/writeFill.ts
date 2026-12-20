import { resolve } from 'node:path';
import { colorizeKey, getAppLogger } from '@intlayer/config/logger';
import { getDictionaries } from '@intlayer/dictionaries-entry';
import { writeContentDeclaration } from '@intlayer/engine/build';
import { formatLocale, formatPath } from '@intlayer/engine/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, Fill } from '@intlayer/types/dictionary';
import { type FillData, formatFillData } from './formatFillData';
import { getAvailableLocalesInDictionary } from './getAvailableLocalesInDictionary';

export const writeFill = async (
  contentDeclarationFile: Dictionary,
  outputLocales: Locale[],
  parentLocales: Locale[],
  configuration: IntlayerConfig
) => {
  const appLogger = getAppLogger(configuration);
  const dictionaries = getDictionaries(configuration);

  const fullDictionary = dictionaries[contentDeclarationFile.key];

  const { filePath } = contentDeclarationFile;

  if (!filePath || !fullDictionary) {
    appLogger('No file path found for dictionary', {
      level: 'error',
    });
    return;
  }

  const fillOptions: Fill | undefined =
    contentDeclarationFile.fill ?? configuration.dictionary?.fill ?? true;

  if ((fillOptions as boolean) === false) {
    appLogger(
      `Auto fill is disabled for '${colorizeKey(fullDictionary.key)}'`,
      {
        level: 'info',
      }
    );
    return;
  }

  const requestedLocales: Locale[] = (
    outputLocales ?? configuration.internationalization.locales
  ).filter((locale) => !parentLocales?.includes(locale));

  // Get locales that actually have translations in the content
  const availableLocales = getAvailableLocalesInDictionary(
    contentDeclarationFile
  );

  // Only write files for locales that have actual translations
  const localeList = requestedLocales.filter((locale) =>
    availableLocales.includes(locale)
  );

  if (localeList.length === 0) {
    appLogger(
      `No translations available for dictionary '${colorizeKey(fullDictionary.key)}'`,
      {
        level: 'info',
      }
    );
    return;
  }

  const fillData: FillData[] = await formatFillData(
    fillOptions as Fill,
    localeList,
    filePath,
    fullDictionary.key,
    configuration
  );

  const writtenLocales: Locale[] = [];
  for await (const output of fillData) {
    if (!output.filePath) {
      appLogger(
        `No file path found for auto filled content declaration for '${colorizeKey(fullDictionary.key)}'`,
        {
          level: 'error',
        }
      );
      continue;
    }

    const { fill, ...rest } = contentDeclarationFile;

    await writeContentDeclaration(
      {
        ...rest,
        filled: true,
        locale: output.isPerLocale ? output.localeList[0] : undefined,
        localId: `${contentDeclarationFile.key}::local::${output.filePath}`,
        filePath: resolve(configuration.system.baseDir, output.filePath), // Use absolute path for vscode extension
      },
      configuration,
      {
        // Per-locale files: write only the specific locale.
        // Multilingual files (string/function fill, single output): include all
        // output locales (including source) so the file is complete.
        localeList: output.isPerLocale
          ? output.localeList
          : (outputLocales ?? configuration.internationalization.locales),
      }
    );

    writtenLocales.push(...output.localeList);
    if (output.isPerLocale) {
      appLogger(
        `Auto filled per-locale content declaration for '${colorizeKey(fullDictionary.key)}' written to ${formatPath(output.filePath)} for locale ${formatLocale(output.localeList[0]!)}`,
        { level: 'info' }
      );
    } else {
      appLogger(
        `Auto filled content declaration for '${colorizeKey(fullDictionary.key)}' written to ${formatPath(output.filePath)}`,
        { level: 'info' }
      );
    }
  }
  return writtenLocales;
};
