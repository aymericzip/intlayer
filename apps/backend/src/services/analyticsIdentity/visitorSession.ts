import {
  getAttributeBrackets,
  getUsualAttribute,
  SESSION_ATTRIBUTE_MAX_LENGTH,
  SESSION_ATTRIBUTE_NAME,
  SESSION_MAX_ATTRIBUTES,
  SESSION_MAX_BYTES,
} from '@intlayer/backend-contract/analytics';

/** Oldest age accepted, excluded. */
const MAX_AGE = 130;

/** Two letters: the ISO 3166-1 code of a country. */
const COUNTRY_CODE = /^[a-z]{2}$/i;

/**
 * Bracket of a number, such as `25-34` for an age of 34.
 *
 * @param name - Attribute, one with brackets.
 * @param value - Exact number.
 * @returns The bracket, `undefined` for a number out of them.
 */
export const toAttributeBracket = (
  name: string,
  value: number
): string | undefined =>
  getAttributeBrackets(name)?.findLast(({ from }) => value >= from)?.value;

const toAttributeValue = (name: string, value: unknown): string | undefined => {
  if (!['string', 'number', 'boolean'].includes(typeof value)) return undefined;

  const text = String(value).trim();

  if (!text) return undefined;

  switch (getUsualAttribute(name)) {
    case 'age': {
      // The exact age is never kept, even written in an unexpected way
      const age = Number.parseFloat(text);

      return age < MAX_AGE ? toAttributeBracket(name, age) : undefined;
    }
    case 'company_size': {
      const size = Number(text);

      // The app can have its own groups, such as `startup`
      return Number.isNaN(size) ? text : toAttributeBracket(name, size);
    }
    case 'country':
      return COUNTRY_CODE.test(text) ? text.toUpperCase() : text;
    default:
      return text;
  }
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
