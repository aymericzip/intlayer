import { getInsertedValue, getInsertion } from './getInsertion';

/**
 * Check if a value is a complex object (not a primitive)
 * Used to determine if values need to be wrapped in fragments
 */
const isComplexValue = (value: any): boolean =>
  value != null &&
  typeof value !== 'string' &&
  typeof value !== 'number' &&
  typeof value !== 'boolean';

// Hoisted: replace/split do not suffer from the stateful lastIndex mutation of .exec()
const insertionRegex = /\{\{\s*(.*?)\s*\}\}/g;

/**
 * Splits an insertion template around its placeholders, in the order of the
 * template.
 *
 * @param template - Text holding `{{ … }}` placeholders.
 * @param values - Values to insert, framework nodes included.
 * @returns The interpolated string when every value is a primitive, otherwise
 * the text chunks and values to render one after the other.
 */
export const splitInsertionTemplate = <T = any>(
  template: string,
  values: Record<string, T> = {}
): { isSimple: boolean; parts: string | T[] } => {
  if (!Object.values(values).some(isComplexValue)) {
    return {
      isSimple: true,
      parts: getInsertion(template, values as Record<string, string | number>),
    };
  }

  const chunks = template.split(insertionRegex);
  const parts: any[] = [];

  for (let i = 0; i < chunks.length; i++) {
    if (i % 2 === 0) {
      if (chunks[i]) parts.push(chunks[i]);
    } else {
      const value = getInsertedValue(chunks[i], values);
      if (value != null) parts.push(value);
    }
  }

  return { isSimple: false, parts };
};
