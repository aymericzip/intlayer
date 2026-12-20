import type { InsertionContent } from '../transpiler';

/**
 * Allow to insert values in a string.
 *
 * Usage:
 *
 * ```ts
 * const content = getInsertion('Hello {{name}}!', {
 *  name: 'John',
 * });
 * // 'Hello John!'
 * ```
 *
 */
export const getInsertion = (
  content: string,
  values: { [K in InsertionContent['fields'][number]]: string | number }
) =>
  content.replace(/\{\{\s*(.*?)\s*\}\}/g, (_, key) => {
    const trimmedKey = key.trim();

    // i18next's unescaped `{{- name}}` is read as `-name`
    const value =
      values[trimmedKey] ?? values[trimmedKey.replace(/^-\s+/, '-')];

    return (value ?? '').toString();
  });
