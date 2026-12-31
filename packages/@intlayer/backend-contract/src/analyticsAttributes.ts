/**
 * Usual attributes of a user, in the order the filters list them. Studio
 * translates their names; any other attribute is accepted too.
 */
export const USUAL_ATTRIBUTES = [
  'plan',
  'role',
  'country',
  'region',
  'age',
  'gender',
  'company_size',
  'industry',
  'login_method',
] as const;

export type UsualAttribute = (typeof USUAL_ATTRIBUTES)[number];

/** Part of a range attribute, such as `25-34`. */
export type AttributeBracket = {
  /** Value stored for the users in the bracket. */
  value: string;
  from: number;
  /** Nothing for the last bracket. */
  to?: number;
};

/** First number of each bracket, of the attributes stored as a range. */
const BRACKET_STARTS: Partial<Record<UsualAttribute, readonly number[]>> = {
  age: [0, 18, 25, 35, 45, 55, 65],
  company_size: [1, 11, 51, 201, 501, 1001],
};

/**
 * Usual attribute a name stands for: `companySize` and `company-size` are
 * `company_size`.
 *
 * @param name - Name given to `identify()`.
 */
export const getUsualAttribute = (name: string): UsualAttribute | undefined => {
  const normalizedName = name
    .replace(/([a-z\d])([A-Z])/g, '$1_$2')
    .replace(/-/g, '_')
    .toLowerCase();

  return USUAL_ATTRIBUTES.find((attribute) => attribute === normalizedName);
};

/**
 * Brackets of an attribute, lowest first.
 *
 * @param name - Name given to `identify()`.
 * @returns `undefined` for an attribute that is not a range.
 */
export const getAttributeBrackets = (
  name: string
): AttributeBracket[] | undefined => {
  const attribute = getUsualAttribute(name);
  const starts = attribute && BRACKET_STARTS[attribute];

  return starts?.map((from, index) => {
    const nextStart = starts[index + 1];

    if (nextStart === undefined) return { value: `${from}+`, from };

    const to = nextStart - 1;

    return { value: from === 0 ? `<${nextStart}` : `${from}-${to}`, from, to };
  });
};
