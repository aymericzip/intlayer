import { getTranslationChanges } from '@intlayer/core/dictionaryManipulator';

type DictionaryContentChange = {
  /** Stored content. */
  previousContent: unknown;
  /** Written content. */
  nextContent: unknown;
  /** Locale of a dictionary declared for a single one. */
  dictionaryLocale?: string | null;
};

/**
 * Locales a write translates, as the target of a `dictionary:write` check.
 *
 * @returns `undefined` when the write changes more than translations.
 */
export const getTranslatedLocales = ({
  previousContent,
  nextContent,
  dictionaryLocale,
}: DictionaryContentChange): string[] | undefined => {
  const { locales, isStructureChanged } = getTranslationChanges(
    previousContent,
    nextContent
  );

  // Every value of such a dictionary belongs to its locale
  if (dictionaryLocale) {
    return isStructureChanged ? [dictionaryLocale, ...locales] : locales;
  }

  return isStructureChanged ? undefined : locales;
};
