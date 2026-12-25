import { formatContentPreview, isReactElementLike } from '@intlayer/lsp/utils';
import type { Dictionary } from '@intlayer/types';
import {
  getContentNodeType,
  getNodeContent,
  NESTED,
  TRANSLATION,
  unescapeFieldKey,
} from '@intlayer/types/nodeType';

/** A text of a dictionary, and the field declaring it. */
export type ContentText = {
  /** Path of the closest field a content file declares by name. */
  fieldPath: string[];
  /** Locale of the text, `undefined` when it is not translated. */
  locale: string | undefined;
  text: string;
};

/** Characters shown before the match in a search result. */
const EXCERPT_LEADING_LENGTH = 30;

/** Characters shown in a search result. */
const EXCERPT_LENGTH = 120;

/**
 * Every text of a built dictionary, in declaration order. Array items and
 * node branches (plural, condition…) belong to the field holding them.
 */
export const collectContentTexts = (
  dictionary: Pick<Dictionary, 'content' | 'locale'>
): ContentText[] => {
  const contentTexts: ContentText[] = [];

  const visit = (
    node: unknown,
    fieldPath: string[],
    locale: string | undefined,
    isNamedField: boolean
  ): void => {
    if (typeof node !== 'object' || node === null || isReactElementLike(node)) {
      const text = formatContentPreview(node, Number.POSITIVE_INFINITY);

      if (text) contentTexts.push({ fieldPath, locale, text });

      return;
    }

    if (Array.isArray(node)) {
      for (const item of node) visit(item, fieldPath, locale, false);

      return;
    }

    const nodeType = getContentNodeType(node);

    // `nest()` holds the key of another dictionary, not a text
    if (nodeType === NESTED) return;

    if (nodeType === TRANSLATION) {
      const translations = getNodeContent(node, TRANSLATION);

      for (const [translationLocale, value] of Object.entries(
        translations ?? {}
      )) {
        visit(value, fieldPath, translationLocale, isNamedField);
      }

      return;
    }

    if (nodeType) {
      visit(getNodeContent(node, nodeType), fieldPath, locale, false);

      return;
    }

    for (const [key, value] of Object.entries(node)) {
      visit(
        value,
        isNamedField ? [...fieldPath, unescapeFieldKey(key)] : fieldPath,
        locale,
        isNamedField
      );
    }
  };

  visit(dictionary.content, [], dictionary.locale, true);

  return contentTexts;
};

/**
 * Part of `text` around the first match of `query`, which stays visible in
 * one line. `undefined` when the text does not match.
 *
 * @param loweredQuery - Searched text, in lower case.
 */
export const getMatchExcerpt = (
  text: string,
  loweredQuery: string
): string | undefined => {
  const matchIndex = text.toLowerCase().indexOf(loweredQuery);

  if (matchIndex === -1) return undefined;

  const start =
    matchIndex > EXCERPT_LEADING_LENGTH
      ? matchIndex - EXCERPT_LEADING_LENGTH
      : 0;
  const end = start + Math.max(EXCERPT_LENGTH, loweredQuery.length * 2);

  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${
    end < text.length ? '…' : ''
  }`;
};
