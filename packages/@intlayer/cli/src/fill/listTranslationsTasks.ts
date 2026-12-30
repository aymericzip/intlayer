import { basename } from 'node:path';
import * as ANSIColors from '@intlayer/config/colors';
import {
  colon,
  colorize,
  colorizeKey,
  colorizePath,
  getAppLogger,
} from '@intlayer/config/logger';
import { getFilterTranslationsOnlyDictionary } from '@intlayer/core/plugins';
import { formatLocale } from '@intlayer/engine/utils';
import { getDictionaries } from '@intlayer/entry';
import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';
import { listMissingTranslationsWithConfig } from '../test';

export type TranslationTask = {
  dictionaryKey: string;
  dictionaryLocalId: LocalDictionaryId;
  sourceLocale: Locale;
  targetLocales: Locale[];
  dictionaryPreset: string;
  dictionaryFilePath: string;
  /** Texts to translate again by locale: their source changed. */
  stalePaths?: Partial<Record<Locale, string[]>>;
};

/** Texts to translate again, by local id of the dictionary, then by locale. */
export type StalePathsByDictionary = ReadonlyMap<
  string,
  Partial<Record<Locale, string[]>>
>;

export const listTranslationsTasks = (
  localIds: LocalDictionaryId[],
  outputLocales: Locale[],
  mode: 'complete' | 'review',
  baseLocale: Locale,
  configuration: IntlayerConfig,
  stalePathsByDictionary: StalePathsByDictionary = new Map()
): TranslationTask[] => {
  const appLogger = getAppLogger(configuration);

  const mergedDictionariesRecord = getDictionaries(configuration);
  const unmergedDictionariesRecord = getUnmergedDictionaries(configuration);

  const allFlatDictionaries = Object.values(unmergedDictionariesRecord).flat();
  const dictionariesToProcess = allFlatDictionaries.filter((dictionary) =>
    localIds.includes(dictionary.localId!)
  );

  const { missingTranslations } =
    listMissingTranslationsWithConfig(configuration);

  const maxKeyLength = Math.max(
    ...dictionariesToProcess.map((dictionary) => dictionary.key.length)
  );

  const translationTasks: TranslationTask[] = [];

  for (const targetUnmergedDictionary of dictionariesToProcess) {
    const dictionaryPreset = colon(
      [
        ' - ',
        colorize('[', ANSIColors.GREY_DARK),
        colorizeKey(targetUnmergedDictionary.key),
        colorize(']', ANSIColors.GREY_DARK),
      ].join(''),
      { colSize: maxKeyLength + 6 }
    );

    const dictionaryKey = targetUnmergedDictionary.key;
    const dictionaryLocalId = targetUnmergedDictionary.localId!;
    const mainDictionaryToProcess: Dictionary | undefined =
      mergedDictionariesRecord[dictionaryKey];
    const dictionaryFilled = targetUnmergedDictionary.filled ?? false;

    if (dictionaryFilled === true) {
      continue;
    }

    if (targetUnmergedDictionary.fill === false) continue;

    const sourceLocale: Locale = (targetUnmergedDictionary.locale ??
      baseLocale) as Locale;

    if (!mainDictionaryToProcess) {
      appLogger(
        `${dictionaryPreset} Dictionary not found in dictionariesRecord. Skipping.`,
        {
          level: 'warn',
        }
      );
      continue;
    }

    if (!targetUnmergedDictionary.filePath) {
      appLogger(`${dictionaryPreset} Dictionary has no file path. Skipping.`, {
        level: 'warn',
      });
      continue;
    }

    const sourceLocaleContent = getFilterTranslationsOnlyDictionary(
      mainDictionaryToProcess,
      sourceLocale
    );

    if (
      Object.keys(sourceLocaleContent as Record<string, unknown>).length === 0
    ) {
      appLogger(
        `${dictionaryPreset} No content found for dictionary in source locale ${formatLocale(sourceLocale)}. Skipping translation for this dictionary.`,
        {
          level: 'warn',
        }
      );
      continue;
    }

    /**
     * In 'complete' mode, filter only the locales with a missing translation,
     * or one whose source changed
     *
     * Skip the dictionary if there are none
     */
    let outputLocalesList: Locale[] = outputLocales as Locale[];
    const stalePaths = stalePathsByDictionary.get(dictionaryLocalId);

    if (mode === 'complete') {
      const missingLocales =
        missingTranslations.find(
          (missingTranslation) => missingTranslation.key === dictionaryKey
        )?.locales ?? [];

      outputLocalesList = outputLocales.filter(
        (locale) =>
          missingLocales.includes(locale) || stalePaths?.[locale]?.length
      );
    }

    if (outputLocalesList.length === 0) {
      appLogger(
        `${dictionaryPreset} ${colorize('No locales to fill, Skipping', ANSIColors.GREY_DARK)} ${colorizePath(basename(targetUnmergedDictionary.filePath))}`,
        {
          level: 'warn',
        }
      );
      continue;
    }

    translationTasks.push({
      dictionaryKey,
      dictionaryLocalId,
      sourceLocale,
      targetLocales: outputLocalesList,
      dictionaryPreset,
      dictionaryFilePath: targetUnmergedDictionary.filePath,
      stalePaths,
    });
  }

  // Return the list of tasks to execute
  return translationTasks;
};
