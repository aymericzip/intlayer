import type { Dictionary } from '@intlayer/types';
import {
  getContentNodeType,
  getNodeContent,
  NESTED,
} from '@intlayer/types/nodeType';

/** Keys that `collectQuotedNames` can find in a source file. */
const TRACEABLE_KEY_PATTERN = /^[\w@$/-]+$/;

/** Whether the uses of a key can be found by its name in the sources. */
export const isTraceableKey = (dictionaryKey: string): boolean =>
  TRACEABLE_KEY_PATTERN.test(dictionaryKey);

/**
 * Names following a quote in a source file. They stop at `.` and `:`, so the
 * dictionary of `'home.title'` or `'home:title'` is among them.
 */
export const collectQuotedNames = (text: string): string[] =>
  [...text.matchAll(/["'`]([\w@$/-]+)/g)].map(([, name]) => name!);

/** Keys of the dictionaries a content reads through `nest()`. */
export const collectNestedKeys = (content: unknown): string[] => {
  if (typeof content !== 'object' || content === null) return [];

  if (getContentNodeType(content) === NESTED) {
    const nested: unknown = getNodeContent(content, NESTED);

    if (typeof nested === 'string') return [nested];

    return nested &&
      typeof nested === 'object' &&
      'dictionaryKey' in nested &&
      typeof nested.dictionaryKey === 'string'
      ? [nested.dictionaryKey]
      : [];
  }

  return Object.values(content).flatMap(collectNestedKeys);
};

/** Every dictionary key read by the contents of the given dictionaries. */
export const collectDictionariesNestedKeys = (
  dictionaries: Pick<Dictionary, 'content'>[]
): string[] =>
  dictionaries.flatMap(({ content }) => collectNestedKeys(content));
