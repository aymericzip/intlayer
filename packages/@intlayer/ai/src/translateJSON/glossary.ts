import type { Locale } from '@intlayer/types/allLocales';
import type { GlossaryTerm } from '@intlayer/types/config';

/** Most terms sent with one request: a glossary must not outweigh the content. */
const MAX_PROMPT_TERMS = 100;

/** Scripts written without spaces: a term has no word boundary to look for. */
const UNSPACED_SCRIPT_REGEX =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/**
 * Identity of a term: two terms that only differ by their case or their outer
 * spaces are the same one.
 */
export const getGlossaryTermKey = (term: string): string =>
  term.trim().normalize('NFC').toLowerCase();

/**
 * Merges glossaries, the first one winning for a term they share.
 *
 * @param glossaries - Glossaries, by decreasing priority.
 */
export const mergeGlossaries = (
  ...glossaries: (readonly GlossaryTerm[] | undefined)[]
): GlossaryTerm[] => {
  const termByKey = new Map<string, GlossaryTerm>();

  for (const glossaryTerm of glossaries.flatMap((glossary) => glossary ?? [])) {
    const termKey = getGlossaryTermKey(glossaryTerm.term);

    if (termKey && !termByKey.has(termKey)) {
      termByKey.set(termKey, glossaryTerm);
    }
  }

  return [...termByKey.values()];
};

/**
 * Translation of a term for a locale, or for its language: `fr-CA` reads the
 * translation of `fr` when it has none.
 */
const getTermTranslation = (
  { term, translate, translations }: GlossaryTerm,
  locale: Locale
): string | undefined => {
  if (translate === false) return term;

  const language = locale.split('-')[0] as Locale;

  return (
    translations?.[locale]?.trim() ||
    translations?.[language]?.trim() ||
    undefined
  );
};

const escapeRegExp = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whether a text uses the term, a short ending such as a plural allowed. */
const getIsTermInText = (term: string, text: string): boolean => {
  const pattern = escapeRegExp(term.trim().normalize('NFC'));

  return new RegExp(
    UNSPACED_SCRIPT_REGEX.test(term)
      ? pattern
      : `(?<![\\p{L}\\p{N}])${pattern}\\p{L}{0,2}(?![\\p{L}\\p{N}])`,
    'iu'
  ).test(text);
};

const collectTexts = (content: unknown): string[] => {
  if (typeof content === 'string') return [content];
  if (typeof content !== 'object' || content === null) return [];

  return Object.values(content).flatMap(collectTexts);
};

/**
 * Terms of the glossary the content uses, one per line, with the translation
 * expected in the output locale.
 *
 * @param glossary - Terms of the project.
 * @param content - Content to translate.
 * @param outputLocale - Locale it is translated into.
 * @returns The section of the prompt, or an empty string without any term.
 */
export const formatGlossary = (
  glossary: readonly GlossaryTerm[] | undefined,
  content: unknown,
  outputLocale: Locale
): string => {
  if (!glossary?.length) return '';

  const text = collectTexts(content).join('\n').normalize('NFC');

  const lines = glossary.flatMap((glossaryTerm) => {
    const { term, translate, description } = glossaryTerm;
    const translation = getTermTranslation(glossaryTerm, outputLocale);

    if (!translation || !term.trim() || !getIsTermInText(term, text)) return [];

    // Serialized: a term is data and cannot write a line of the prompt
    const rule =
      translate === false
        ? `${JSON.stringify(term)}: keep as it is, do not translate`
        : `${JSON.stringify(term)} → ${JSON.stringify(translation)}`;

    return [
      `- ${rule}${description ? ` (meaning: ${JSON.stringify(description)})` : ''}`,
    ];
  });

  if (lines.length === 0) return '';

  return [
    'Follow these terms in the translation. Adapt their case, number and gender to the sentence.',
    ...lines.slice(0, MAX_PROMPT_TERMS),
  ].join('\n');
};
