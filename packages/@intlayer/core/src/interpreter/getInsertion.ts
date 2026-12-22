import type { InsertionContent } from '../transpiler';

/**
 * Reads the value of a placeholder.
 *
 * @param placeholder - Text between the braces of the placeholder.
 * @param values - Values to insert.
 */
export const getInsertedValue = <Value>(
  placeholder: string,
  values: Record<string, Value>
): Value | undefined => {
  const key = placeholder.trim();

  // i18next's unescaped `{{- name}}` is read as `-name`
  return values[key] ?? values[key.replace(/^-\s+/, '-')];
};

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
  content.replace(/\{\{\s*(.*?)\s*\}\}/g, (_, placeholder) =>
    (getInsertedValue(placeholder, values) ?? '').toString()
  );
