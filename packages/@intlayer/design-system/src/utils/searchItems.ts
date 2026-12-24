/** Words from this length accept one typo. */
const MIN_FUZZY_LENGTH = 4;

const DIACRITICS = /\p{Diacritic}/gu;
const WORDS = /[\p{L}\p{N}]+/gu;
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

/** Lowercase text without accents, so `francais` finds `Français`. */
export const normalizeSearchText = (text: string): string =>
  text.normalize('NFD').replace(DIACRITICS, '').toLowerCase();

/**
 * Whether `text` starts with `word`, give or take one replaced, missing, extra
 * or swapped character. The first character must be right.
 */
const startsWithTypo = (text: string, word: string): boolean => {
  let index = 0;

  while (index < word.length && text[index] === word[index]) index += 1;

  if (index === 0) return false;

  return (
    text.startsWith(word.slice(index + 1), index + 1) ||
    text.startsWith(word.slice(index), index + 1) ||
    text.startsWith(word.slice(index + 1), index) ||
    (text[index] === word[index + 1] &&
      text[index + 1] === word[index] &&
      text.startsWith(word.slice(index + 2), index + 2))
  );
};

/** Lower is better, `Infinity` without a match. */
type WordScorer = (field: string, word: string) => number;

/**
 * Score of a word in a field, both normalized. Prefers the whole field (0),
 * then its start (1), the start of a word (2), the rest (3).
 */
export const getExactScore: WordScorer = (field, word) => {
  const position = field.indexOf(word);

  if (position === -1) return Infinity;
  if (position === 0) return field.length === word.length ? 0 : 1;

  return WORD_CHARACTER.test(field.charAt(position - 1)) ? 3 : 2;
};

/** {@link getExactScore} accepting one typo (4). */
export const getFuzzyScore: WordScorer = (field, word) => {
  const exactScore = getExactScore(field, word);

  if (exactScore !== Infinity || word.length < MIN_FUZZY_LENGTH)
    return exactScore;

  return field
    .match(WORDS)
    ?.some((fieldWord) => startsWithTypo(fieldWord, word))
    ? 4
    : Infinity;
};

/**
 * Filters items on a text query, best matches first. Every word must match a
 * field, whatever its case and accents. Typos are only accepted when nothing
 * matches the query as typed.
 *
 * @param items - Items to search in.
 * @param query - Text typed by the user. Empty, it returns every item.
 * @param getFields - Searched texts of an item, the most relevant first.
 *
 * @example
 * searchItems(countries, 'germny', ({ name, code }) => [name, code]);
 */
export const searchItems = <Item>(
  items: readonly Item[],
  query: string,
  getFields: (item: Item) => readonly (string | undefined)[]
): Item[] => {
  const words = normalizeSearchText(query).split(/\s+/).filter(Boolean);

  if (words.length === 0) return [...items];

  const candidates = items.map((item) => ({
    item,
    fields: getFields(item).map((field) => normalizeSearchText(field ?? '')),
  }));

  const rankWith = (getScore: WordScorer): Item[] =>
    candidates
      .map(({ item, fields }) => {
        let score = 0;

        for (const word of words) {
          // The position of the field only decides between equal matches
          score += Math.min(
            ...fields.map((field, index) => getScore(field, word) + index / 100)
          );

          if (score === Infinity) break;
        }

        return { item, score };
      })
      .filter(({ score }) => score !== Infinity)
      .sort((first, second) => first.score - second.score)
      .map(({ item }) => item);

  const exactMatches = rankWith(getExactScore);

  return exactMatches.length > 0 ? exactMatches : rankWith(getFuzzyScore);
};
