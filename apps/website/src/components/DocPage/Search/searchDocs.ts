import {
  getExactScore,
  getFuzzyScore,
  normalizeSearchText,
} from '@intlayer/design-system/utils';
import type { DocMetadata } from '@intlayer/docs';

type IndexedDoc = {
  doc: DocMetadata;
  /** Normalized texts, each with the importance of its matches. */
  fields: { text: string; weight: number }[];
};

export type DocSearchIndex = IndexedDoc[];

const TITLE_WEIGHT = 1;
const SLUG_WEIGHT = 0.8;
const KEYWORD_WEIGHT = 0.5;
const DESCRIPTION_WEIGHT = 0.3;

/** Quality of the scores of a word: whole field, start, word start, rest, typo. */
const MATCH_QUALITIES = [1, 0.95, 0.9, 0.5, 0.4] as const;

/**
 * Bonus of a page whose title holds the whole query, doubled when the title is
 * nothing else.
 */
const PHRASE_BONUS = 0.15;

/** Priority assumed for a page without `priority` front matter. */
const DEFAULT_DOC_PRIORITY = 5;

/** Bonus of a priority 10 page: it only reorders pages of close relevance. */
const PRIORITY_BONUS = 0.15;

/** Pages below this share of the best score are left out. */
const MINIMUM_RELATIVE_SCORE = 0.45;

const WORDS = /[\p{L}\p{N}]+/gu;
const SEPARATORS = /[^\p{L}\p{N}]+/gu;

/** Plural of the words which are long enough to have one. */
const PLURAL = /(?<=\p{L}{3}[^s\P{L}])s$/u;

/** Scripts written without spaces between the words. */
const UNSPACED_SCRIPT =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** Punctuation around a word, as in `next-intl?`. */
const EDGE_PUNCTUATION = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/** Whether a word can be split: `next-intl`, or a script without spaces. */
const isCompound = (word: string): boolean =>
  word.replace(WORDS, '') !== '' || UNSPACED_SCRIPT.test(word);

const splitWord = (word: string): string[] =>
  (word.match(WORDS) ?? []).flatMap((part) =>
    UNSPACED_SCRIPT.test(part)
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: 'word' }).segment(part),
          ({ segment }) => segment
        )
      : part.replace(PLURAL, '')
  );

/** Words of a query. Those found as typed, like `next-intl`, stay whole. */
const getQueryWords = (index: DocSearchIndex, query: string): string[] => {
  const isKnown = (word: string): boolean =>
    index.some(({ fields }) => fields.some(({ text }) => text.includes(word)));

  const words = query
    .split(/\s+/)
    .map((word) => word.replace(EDGE_PUNCTUATION, ''))
    .filter(Boolean)
    .flatMap((word) =>
      isCompound(word) && isKnown(word) ? word : splitWord(word)
    );

  return [...new Set(words)];
};

/** Prepares the pages once, to search in them on every key press. */
export const createDocSearchIndex = (docs: DocMetadata[]): DocSearchIndex =>
  docs.map((doc) => ({
    doc,
    fields: [
      { text: doc.title, weight: TITLE_WEIGHT },
      // `Auto Fill` is also found as `autofill`
      { text: doc.title.replace(SEPARATORS, ''), weight: SLUG_WEIGHT },
      ...doc.slugs.map((text) => ({ text, weight: SLUG_WEIGHT })),
      ...doc.keywords.map((text) => ({ text, weight: KEYWORD_WEIGHT })),
      { text: doc.description, weight: DESCRIPTION_WEIGHT },
    ].map(({ text, weight }) => ({
      text: normalizeSearchText(text ?? ''),
      weight,
    })),
  }));

/** Relevance of every page for a word, from 0 to 1. */
const getWordRelevances = (index: DocSearchIndex, word: string): number[] => {
  const getRelevances = (getScore: typeof getExactScore): number[] =>
    index.map(({ fields }) =>
      Math.max(
        ...fields.map(
          ({ text, weight }) =>
            weight * (MATCH_QUALITIES[getScore(text, word)] ?? 0)
        )
      )
    );

  const exactRelevances = getRelevances(getExactScore);

  // Typos are only accepted in words which are nowhere as typed
  return exactRelevances.some((relevance) => relevance > 0)
    ? exactRelevances
    : getRelevances(getFuzzyScore);
};

/**
 * Searches the pages. Rare words count more than common ones, so a question in
 * full sentences works too. Among equally relevant matches, pages with a higher
 * `priority` front matter come first.
 *
 * @param index - Index built by {@link createDocSearchIndex}.
 * @param query - Text typed by the user.
 * @returns The matching pages, best first.
 */
export const searchDocIndex = (
  index: DocSearchIndex,
  query: string
): DocMetadata[] => {
  const normalizedQuery = normalizeSearchText(query).trim();
  const scores = index.map(() => 0);
  let totalRarity = 0;

  for (const word of getQueryWords(index, normalizedQuery)) {
    const relevances = getWordRelevances(index, word);
    const matchCount = relevances.filter((relevance) => relevance > 0).length;
    const rarity = Math.log(1 + index.length / Math.max(1, matchCount));

    totalRarity += rarity;
    for (const [docIndex, relevance] of relevances.entries()) {
      scores[docIndex] += relevance * rarity;
    }
  }

  if (totalRarity === 0) return [];

  const results = index.map(({ doc, fields: [title] }, docIndex) => {
    const relevance = scores[docIndex] / totalRarity;
    const phraseBonus = title.text.includes(normalizedQuery)
      ? PHRASE_BONUS * (1 + normalizedQuery.length / title.text.length)
      : 0;

    return {
      doc,
      score: relevance === 0 ? 0 : relevance + phraseBonus,
      priorityBonus:
        (PRIORITY_BONUS * (doc.priority ?? DEFAULT_DOC_PRIORITY)) / 10,
    };
  });
  const bestScore = Math.max(...results.map(({ score }) => score));

  return results
    .filter(
      ({ score }) => score > 0 && score >= bestScore * MINIMUM_RELATIVE_SCORE
    )
    .sort(
      (first, second) =>
        second.score +
        second.priorityBonus -
        (first.score + first.priorityBonus)
    )
    .map(({ doc }) => doc);
};
