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
import { getDictionaries } from '@intlayer/dictionaries-entry';
import { getUnmergedDictionaries } from '@intlayer/dictionaries-entry/unmerged';
import { formatLocale } from '@intlayer/engine/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';
import { listMissingTranslationsWithConfig } from '../test';
import type { FillJournal, SourceChange } from './fillJournal';

export type TranslationTask = {
  dictionaryKey: string;
  dictionaryLocalId: LocalDictionaryId;
  sourceLocale: Locale;
  targetLocales: Locale[];
  dictionaryPreset: string;
  dictionaryFilePath: string;
  changes?: Partial<Record<Locale, SourceChange[]>>;
};

export const listTranslationsTasks = (
  localIds: LocalDictionaryId[],
  outputLocales: Locale[],
  mode: 'complete' | 'review',
  baseLocale: Locale,
  configuration: IntlayerConfig,
  journal?: FillJournal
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

    const dictionaryFill =
      targetUnmergedDictionary.fill ?? configuration.dictionary?.fill ?? false;

    if (dictionaryFill === false) continue;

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
     * In 'complete' mode, filter only the missing locales to translate
     *
     * Skip the dictionary if there are no missing locales to translate
     */
    let outputLocalesList: Locale[] = outputLocales as Locale[];

    if (mode === 'complete') {
      outputLocalesList =
        missingTranslations
          .find(
            (missingTranslation) => missingTranslation.key === dictionaryKey
          )
          ?.locales.filter((locale) => outputLocales.includes(locale)) ?? [];
    }

    const changes: TranslationTask['changes'] = {};
    if (journal) {
      // A per-locale target must not become a second, reverse translation source.
      if (sourceLocale !== baseLocale) continue;
      const source = targetUnmergedDictionary.locale
        ? targetUnmergedDictionary.content
        : getFilterTranslationsOnlyDictionary(
            targetUnmergedDictionary,
            sourceLocale
          ).content;
      const track = journal.track(dictionaryLocalId, sourceLocale, source);
      outputLocalesList = outputLocales.filter((locale) => {
        if (locale === sourceLocale) return false;
        const changed = track(locale);
        if (mode === 'complete' && changed.length) changes[locale] = changed;
        return outputLocalesList.includes(locale) || changed.length > 0;
      });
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
      changes,
      sourceLocale,
      targetLocales: outputLocalesList,
      dictionaryPreset,
      dictionaryFilePath: targetUnmergedDictionary.filePath,
    });
  }

  // Return the list of tasks to execute
  return translationTasks;
};
