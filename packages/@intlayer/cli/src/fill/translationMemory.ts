import type { Locale } from '@intlayer/types/allLocales';
import type { GlossaryTerm } from '@intlayer/types/config';
import type { TextsByPath } from './translationTexts';

/** Translations of the project the fill can use again. */
export type TranslationMemory = {
  /** Records the translations of a dictionary in a locale. */
  add: (translations: MemoryTranslations) => void;
  /** Known translation of a text, if there is a single one. */
  find: (query: MemoryQuery) => string | undefined;
};

type MemoryTranslations = {
  localId: string;
  locale: Locale;
  sourceTexts: TextsByPath;
  targetTexts: TextsByPath;
  /** Translations of a previous source: never used again. */
  stalePaths: readonly string[];
};

type MemoryQuery = {
  localId: string;
  locale: Locale;
  path: string;
  text: string;
};

/**
 * Whether a translation follows the glossary. A declined form is seen as a
 * difference: the text then goes to the AI, which reads the glossary.
 */
const isFollowingGlossary = (
  glossary: readonly GlossaryTerm[],
  locale: Locale,
  source: string,
  target: string
): boolean => {
  const lowerCaseSource = source.toLowerCase();
  const lowerCaseTarget = target.toLowerCase();

  return glossary.every(({ term, translate, translations }) => {
    if (!lowerCaseSource.includes(term.toLowerCase())) return true;

    const expected = translate === false ? term : translations?.[locale];

    return !expected || lowerCaseTarget.includes(expected.toLowerCase());
  });
};

/**
 * Translation memory of a fill, read from the content of the project.
 *
 * - The same text at the same place keeps its translation.
 * - A text translated elsewhere takes this translation, unless the project
 *   translates it in several ways: the AI then chooses from the context.
 *
 * @param glossary - Terms of the configuration: they win over the memory.
 */
export const createTranslationMemory = (
  glossary: readonly GlossaryTerm[] = []
): TranslationMemory => {
  const translationsByText = new Map<string, Set<string>>();
  const translationByPlace = new Map<string, string>();

  const getKey = (...parts: string[]): string => JSON.stringify(parts);

  return {
    add: ({ localId, locale, sourceTexts, targetTexts, stalePaths }) => {
      const ignoredPaths = new Set(stalePaths);

      for (const [path, source] of sourceTexts) {
        const target = targetTexts.get(path);

        if (target === undefined || ignoredPaths.has(path)) continue;

        translationByPlace.set(getKey(localId, locale, path, source), target);

        // Often a text copied and never translated
        if (target === source) continue;

        const textKey = getKey(locale, source);
        const translations = translationsByText.get(textKey) ?? new Set();

        translations.add(target);
        translationsByText.set(textKey, translations);
      }
    },
    find: ({ localId, locale, path, text }) => {
      const ownTranslation = translationByPlace.get(
        getKey(localId, locale, path, text)
      );

      if (ownTranslation !== undefined) return ownTranslation;

      const translations = translationsByText.get(getKey(locale, text));

      if (translations?.size !== 1) return undefined;

      const [translation] = translations;

      return translation !== undefined &&
        isFollowingGlossary(glossary, locale, text, translation)
        ? translation
        : undefined;
    },
  };
};
