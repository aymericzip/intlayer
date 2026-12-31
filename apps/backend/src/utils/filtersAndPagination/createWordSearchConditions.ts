import { escapeRegularExpression } from '@utils/escapeRegularExpression';

/** Words read from a search: each one is tested on every field. */
const MAX_SEARCH_WORDS = 10;

/** Accented forms of the Latin letters: the database compares them as is. */
const LETTER_VARIANTS: Readonly<Record<string, string>> = {
  a: '[aàáâãäå]',
  c: '[cç]',
  e: '[eèéêë]',
  i: '[iìíîï]',
  n: '[nñ]',
  o: '[oòóôõö]',
  u: '[uùúûü]',
  y: '[yýÿ]',
};

const SEPARATORS = /[\s._-]+/g;
const OPTIONAL_SEPARATORS = '[\\s._-]*';

/** Parts of a pasted URL that the stored one may not have. */
const URL_DECORATION = /^(?:https?:\/\/)?(?:www\.)?|(?:\.git)?\/*$/g;

const getCharacterPattern = (character: string): string => {
  const [letter = character] = character.normalize('NFD');

  return LETTER_VARIANTS[letter] ?? escapeRegularExpression(character);
};

/**
 * Pattern of a word without separators, whatever its case, accents and separators:
 * `nextjs` finds `Next.js`, `my-app` finds `my app`.
 */
const createWordPattern = (word: string): RegExp =>
  new RegExp([...word].map(getCharacterPattern).join(OPTIONAL_SEPARATORS), 'i');

/** Condition of one word: at least one of the fields contains it. */
export type WordSearchCondition = { $or: Record<string, RegExp | string>[] };

/**
 * Conditions of a text searched in several fields, to combine with `$and`:
 * every word must be in one of the fields, not all in the same one.
 *
 * @param search - Text typed by the user. Always taken literally.
 * @param fields - Paths of the searched fields.
 * @param getOtherConditions - Other matches of a word, given in lower case and
 *   without separators.
 * @returns No condition for a text without any letter or digit to search.
 */
export const createWordSearchConditions = (
  search: string,
  fields: readonly string[],
  getOtherConditions?: (word: string) => WordSearchCondition['$or']
): WordSearchCondition[] =>
  String(search)
    .normalize('NFC')
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(URL_DECORATION, '').replace(SEPARATORS, ''))
    .filter(Boolean)
    .slice(0, MAX_SEARCH_WORDS)
    .map((word) => {
      const pattern = createWordPattern(word);

      return {
        $or: [
          ...fields.map((field) => ({ [field]: pattern })),
          ...(getOtherConditions?.(word) ?? []),
        ],
      };
    });
