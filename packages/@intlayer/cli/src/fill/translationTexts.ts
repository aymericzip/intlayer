import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import type { Locale } from '@intlayer/types/allLocales';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  type ExtractedContentProps,
  extractTranslatableContent,
} from './extractTranslatableContent';

/** Texts of a content in one locale, by path (`hero.title`). */
export type TextsByPath = Map<string, string>;

/** No dictionary has it: only the texts shared by every locale remain. */
const UNDECLARED_LOCALE = 'zxx' as Locale;

/** Writes a path as one string. A dot inside of a key is escaped. */
export const formatTextPath = (path: readonly (string | number)[]): string =>
  path.map((key) => String(key).replaceAll('.', '\\.')).join('.');

/** Reads back the keys of a path written by {@link formatTextPath}. */
export const parseTextPath = (textPath: string): string[] =>
  textPath.split(/(?<!\\)\./).map((key) => key.replaceAll('\\.', '.'));

/** Text as declared, with its variables. */
export const getDeclaredText = ({
  value,
  replacement = {},
}: Pick<ExtractedContentProps, 'value' | 'replacement'>): string =>
  Object.entries(replacement).reduce(
    (text, [placeholder, original]) =>
      text.replace(placeholder, () => original),
    value
  );

/** Texts to translate of a content, by path. */
const getTexts = (content: unknown): TextsByPath =>
  new Map(
    extractTranslatableContent(content).extractedContent.map((extracted) => [
      formatTextPath(extracted.path),
      getDeclaredText(extracted),
    ])
  );

const getLocaleTexts = (dictionary: Dictionary, locale: Locale): TextsByPath =>
  dictionary.locale
    ? dictionary.locale === locale
      ? getTexts(dictionary.content)
      : new Map()
    : getTexts(getPerLocaleDictionary(dictionary, locale).content);

/** Whether two declarations of a key hold the same entry of a collection. */
const isSameEntry = (first: Dictionary, second: Dictionary): boolean =>
  JSON.stringify([first.key, first.item, first.variant]) ===
  JSON.stringify([second.key, second.item, second.variant]);

/**
 * Texts of a dictionary in its source locale. The texts declared once for
 * every locale are left out: they have no translation.
 */
export const getSourceTexts = (
  dictionary: Dictionary,
  sourceLocale: Locale
): TextsByPath => {
  const texts = getLocaleTexts(dictionary, sourceLocale);

  for (const path of getLocaleTexts(dictionary, UNDECLARED_LOCALE).keys()) {
    texts.delete(path);
  }

  return texts;
};

/**
 * Translations of a dictionary in a locale: its own, then those of the files
 * filled from it.
 *
 * @param dictionary - Source dictionary.
 * @param declarations - Every declaration of the same key.
 * @param locale - Target locale.
 */
export const getTargetTexts = (
  dictionary: Dictionary,
  declarations: readonly Dictionary[],
  locale: Locale
): TextsByPath => {
  const texts = getLocaleTexts(dictionary, locale);

  for (const declaration of declarations) {
    const isTranslationFile =
      declaration.localId !== dictionary.localId &&
      declaration.location !== 'remote' &&
      (declaration.filled === true || declaration.locale === locale) &&
      isSameEntry(declaration, dictionary);

    if (!isTranslationFile) continue;

    for (const [path, text] of getLocaleTexts(declaration, locale)) {
      if (!texts.has(path)) texts.set(path, text);
    }
  }

  return texts;
};

type ContentNode = Record<string, unknown> | unknown[];

const isContainer = (value: unknown): value is ContentNode =>
  typeof value === 'object' && value !== null;

/**
 * Part of a content holding the given texts. A list is kept whole: its
 * translation replaces the previous one as a whole.
 */
export const pickTexts = (
  content: unknown,
  textPaths: readonly string[]
): Record<string, unknown> => {
  const picked: Record<string, unknown> = {};

  for (const textPath of textPaths) {
    const keys = parseTextPath(textPath);
    let source: unknown = content;
    let target = picked;

    for (const [index, key] of keys.entries()) {
      const value = isContainer(source)
        ? (source as Record<string, unknown>)[key]
        : undefined;

      if (value === undefined) break;

      if (index === keys.length - 1 || Array.isArray(value)) {
        target[key] = value;
        break;
      }

      target[key] ??= {};
      target = target[key] as Record<string, unknown>;
      source = value;
    }
  }

  return picked;
};
