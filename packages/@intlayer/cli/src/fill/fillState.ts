import { getUnmergedDictionaries } from '@intlayer/entry/unmerged';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  type FillJournal,
  getFillJournalPath,
  getStalePaths,
  readFillJournal,
  type RecordedTranslations,
  recordTranslations,
  writeFillJournal,
} from './fillJournal';
import type { StalePathsByDictionary } from './listTranslationsTasks';
import {
  createTranslationMemory,
  type TranslationMemory,
} from './translationMemory';
import {
  getSourceTexts,
  getTargetTexts,
  type TextsByPath,
} from './translationTexts';

type FillStateOptions = {
  hasJournal: boolean;
  hasMemory: boolean;
};

type DictionaryTexts = {
  sourceTexts: TextsByPath;
  targetTexts: Map<Locale, TextsByPath>;
};

/** What a fill knows of the translations already in the project. */
export type FillState = {
  /** Texts whose source changed since their translation. */
  stalePathsByDictionary: StalePathsByDictionary;
  /** `undefined` when the memory is turned off. */
  memory?: TranslationMemory;
  /** Records the translations a task just wrote. */
  markFilled: (
    localId: string,
    dictionaryOutput: Dictionary,
    locales: readonly Locale[]
  ) => void;
  /** Saves the state of the filled dictionaries for the next fill. */
  writeJournal: () => Promise<void>;
};

/**
 * Reads the texts of the project, compares them to the journal, and fills the
 * translation memory.
 *
 * @param dictionariesToFill - Dictionaries the journal follows.
 * @param baseLocale - Locale to translate from.
 */
export const createFillState = async (
  dictionariesToFill: readonly Dictionary[],
  baseLocale: Locale,
  configuration: IntlayerConfig,
  { hasJournal, hasMemory }: FillStateOptions
): Promise<FillState> => {
  const targetLocales = configuration.internationalization.locales.filter(
    (locale) => locale !== baseLocale
  );
  const declarationsByKey = getUnmergedDictionaries(configuration);
  // A file translated to another locale is never a source: translating it back
  // would replace the original
  const sourceDictionaries = Object.values(declarationsByKey)
    .flat()
    .filter(
      ({ localId, location, locale, filled }) =>
        localId &&
        location !== 'remote' &&
        filled !== true &&
        (!locale || locale === baseLocale)
    );
  const followedIds = new Set<string | undefined>(
    dictionariesToFill.map(({ localId }) => localId)
  );

  const journalPath = hasJournal
    ? getFillJournalPath(configuration)
    : undefined;
  const journal = journalPath
    ? await readFillJournal(journalPath, configuration)
    : undefined;

  const memory = hasMemory
    ? createTranslationMemory(configuration.ai?.glossary)
    : undefined;
  const textsByDictionary = new Map<string, DictionaryTexts>();
  const stalePathsByDictionary = new Map<
    string,
    Partial<Record<Locale, string[]>>
  >();

  for (const dictionary of sourceDictionaries) {
    const localId = String(dictionary.localId);
    const sourceTexts = getSourceTexts(dictionary, baseLocale);
    const texts: DictionaryTexts = { sourceTexts, targetTexts: new Map() };
    const stalePathsByLocale: Partial<Record<Locale, string[]>> = {};

    for (const locale of targetLocales) {
      const targetTexts = getTargetTexts(
        dictionary,
        declarationsByKey[dictionary.key] ?? [],
        locale
      );
      const stalePaths = getStalePaths(
        journal?.[localId],
        locale,
        sourceTexts,
        targetTexts
      );

      texts.targetTexts.set(locale, targetTexts);
      if (stalePaths.length > 0) stalePathsByLocale[locale] = stalePaths;
      memory?.add({ localId, locale, sourceTexts, targetTexts, stalePaths });
    }

    textsByDictionary.set(localId, texts);

    if (Object.keys(stalePathsByLocale).length > 0) {
      stalePathsByDictionary.set(localId, stalePathsByLocale);
    }
  }

  const filledTexts = new Map<string, Map<Locale, TextsByPath>>();

  const getRecordedEntries = (localId: string): FillJournal[string] => {
    const { sourceTexts, targetTexts } = textsByDictionary.get(localId) ?? {
      sourceTexts: new Map(),
      targetTexts: new Map(),
    };
    const translations = new Map<Locale, RecordedTranslations>(
      targetLocales.map((locale) => {
        const filled = filledTexts.get(localId)?.get(locale);

        return [
          locale,
          {
            texts: filled ?? targetTexts.get(locale) ?? new Map(),
            isFilled: filled !== undefined,
          },
        ];
      })
    );

    return recordTranslations(journal?.[localId], sourceTexts, translations);
  };

  return {
    stalePathsByDictionary,
    memory,
    markFilled: (localId, dictionaryOutput, locales) => {
      filledTexts.set(
        localId,
        new Map(
          locales.map((locale) => [
            locale,
            getTargetTexts(dictionaryOutput, [], locale),
          ])
        )
      );
    },
    writeJournal: async () => {
      if (!journalPath || !journal) return;

      // A dictionary left out of this fill keeps its entries, a removed one
      // loses them
      const nextJournal = Object.fromEntries(
        [...textsByDictionary.keys()].flatMap((localId) =>
          followedIds.has(localId)
            ? [[localId, getRecordedEntries(localId)]]
            : journal[localId]
              ? [[localId, journal[localId]]]
              : []
        )
      );

      await writeFillJournal(journalPath, nextJournal, journal);
    },
  };
};
