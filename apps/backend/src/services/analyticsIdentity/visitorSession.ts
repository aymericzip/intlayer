import {
  SESSION_ATTRIBUTE_MAX_LENGTH,
  SESSION_ATTRIBUTE_NAME,
  SESSION_MAX_ATTRIBUTES,
  SESSION_MAX_BYTES,
} from '@intlayer/backend-contract/analytics';

/** First age of each bracket after the first one. */
const AGE_BRACKET_STARTS = [18, 25, 35, 45, 55, 65];

/**
 * Bracket of an age, such as `25-34`: the exact age is not kept.
 *
 * @param age - Age in years.
 * @returns The bracket, `undefined` for an impossible age.
 */
export const toAgeBracket = (age: number): string | undefined => {
  if (!(age >= 0 && age < 130)) return undefined;

  const nextIndex = AGE_BRACKET_STARTS.findIndex((start) => age < start);

  if (nextIndex === 0) return `<${AGE_BRACKET_STARTS[0]}`;
  if (nextIndex === -1) return `${AGE_BRACKET_STARTS.at(-1)}+`;

  return `${AGE_BRACKET_STARTS[nextIndex - 1]}-${AGE_BRACKET_STARTS[nextIndex]! - 1}`;
};

const toAttributeValue = (name: string, value: unknown): string | undefined => {
  if (name === 'age') {
    return typeof value === 'number' || typeof value === 'string'
      ? toAgeBracket(Number.parseFloat(String(value)))
      : undefined;
  }
  if (!['string', 'number', 'boolean'].includes(typeof value)) return undefined;

  return String(value).trim() || undefined;
};

/**
 * Attributes given to `identify()`, as the reports store them. An invalid one
 * is dropped rather than refused: the visit still counts.
 *
 * @param session - Attributes sent by the browser.
 * @returns The attributes, `undefined` without any.
 */
export const sanitizeSession = (
  session: Record<string, unknown> = {}
): Record<string, string> | undefined => {
  let byteCount = 0;
  const attributes = Object.entries(session)
    .flatMap(([name, value]): [string, string][] => {
      const attributeValue = toAttributeValue(name, value);

      return attributeValue !== undefined &&
        SESSION_ATTRIBUTE_NAME.test(name) &&
        name.length <= SESSION_ATTRIBUTE_MAX_LENGTH &&
        attributeValue.length <= SESSION_ATTRIBUTE_MAX_LENGTH
        ? [[name, attributeValue]]
        : [];
    })
    .slice(0, SESSION_MAX_ATTRIBUTES)
    .filter((attribute) => {
      byteCount += Buffer.byteLength(attribute.join());

      return byteCount <= SESSION_MAX_BYTES;
    });

  return attributes.length > 0 ? Object.fromEntries(attributes) : undefined;
};
