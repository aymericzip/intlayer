import type { Dictionary } from '@intlayer/types/dictionary';
import {
  getContentNodeType,
  getNodeContent,
  INSERTION,
  TRANSLATION,
} from '@intlayer/types/nodeType';
import { generateKey } from './generateKey';

/** Text of a content field in `locale`, through insertion and translation nodes. */
const getFieldText = (
  field: unknown,
  locale: string | undefined
): string | undefined => {
  if (typeof field === 'string') return field;
  if (typeof field !== 'object' || field === null) return undefined;

  const nodeType = getContentNodeType(field);

  if (nodeType === INSERTION)
    return getFieldText(getNodeContent(field, INSERTION), locale);

  if (nodeType !== TRANSLATION || !locale) return undefined;

  const translations = getNodeContent(field, TRANSLATION) as
    | Record<string, unknown>
    | undefined;

  return getFieldText(translations?.[locale], locale);
};

/** Source-locale text → field name, as already declared under a dictionary key. */
const getDeclaredFieldsByText = (
  dictionaries: Dictionary[],
  defaultLocale: string | undefined
): Map<string, string> => {
  const fieldsByText = new Map<string, string>();

  for (const { content, locale } of dictionaries) {
    // Another locale's file holds translations, not source texts
    if (locale !== undefined && locale !== defaultLocale) continue;
    if (typeof content !== 'object' || content === null) continue;

    for (const [fieldName, field] of Object.entries(content)) {
      const text = getFieldText(field, defaultLocale);

      if (text !== undefined && !fieldsByText.has(text))
        fieldsByText.set(text, fieldName);
    }
  }

  return fieldsByText;
};

/**
 * Extracted texts that no declaration of the dictionary holds in the source
 * locale: new texts, or texts edited since the dictionary was written.
 *
 * @param extractedContent - Extracted texts by field name.
 * @param dictionaries - Declarations stored under the dictionary key.
 * @param defaultLocale - Locale of the source texts.
 */
export const getUndeclaredTexts = (
  extractedContent: Record<string, string>,
  dictionaries: Dictionary[],
  defaultLocale: string | undefined
): string[] => {
  const declaredFieldsByText = getDeclaredFieldsByText(
    dictionaries,
    defaultLocale
  );

  return Object.values(extractedContent).filter(
    (text) => !declaredFieldsByText.has(text)
  );
};

/**
 * New name of each extracted field, so a text keeps the field its dictionary
 * already stores it under.
 *
 * Names are derived from the text and numbered in source order when they
 * collide (`saveChanges`, `saveChanges1`). Adding, moving or removing one of
 * the colliding texts would otherwise hand its translations to another text.
 *
 * @param extractedContent - Extracted texts by field name.
 * @param dictionaries - Declarations already stored under the dictionary key.
 * @param defaultLocale - Locale of the source texts.
 * @param unavailableKeys - Names a text not declared yet must not take.
 * @returns The fields to rename, from extracted to stable name.
 */
export const getStableContentKeys = (
  extractedContent: Record<string, string>,
  dictionaries: Dictionary[],
  defaultLocale: string | undefined,
  unavailableKeys: ReadonlySet<string>
): Map<string, string> => {
  const declaredFieldsByText = getDeclaredFieldsByText(
    dictionaries,
    defaultLocale
  );
  const stableKeys = new Map<string, string>();
  const claimedKeys = new Set<string>();

  for (const [key, text] of Object.entries(extractedContent)) {
    const declaredKey = declaredFieldsByText.get(text);

    if (declaredKey === undefined || claimedKeys.has(declaredKey)) continue;

    stableKeys.set(key, declaredKey);
    claimedKeys.add(declaredKey);
  }

  const takenKeys = new Set([...unavailableKeys, ...claimedKeys]);

  for (const [key, text] of Object.entries(extractedContent)) {
    if (stableKeys.has(key)) continue;

    const availableKey = takenKeys.has(key)
      ? generateKey(text, takenKeys)
      : key;

    stableKeys.set(key, availableKey);
    takenKeys.add(availableKey);
  }

  return new Map(
    [...stableKeys].filter(([key, stableKey]) => key !== stableKey)
  );
};
