/** Plain object, as stored in a record. */
export type PlainObject = Record<string, unknown>;

/** Whether a value is a plain object (not an array, a date or `null`). */
export const isPlainObject = (value: unknown): value is PlainObject =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  !(value instanceof Date);

/** Copy of `source` without `key`. */
export const omitKey = (source: PlainObject, key: string): PlainObject =>
  Object.fromEntries(
    Object.entries(source).filter(([entryKey]) => entryKey !== key)
  );

/**
 * Reads a dotted path (`seo.description`) in an object.
 *
 * @param source - Object to read.
 * @param path - Dotted path, without array segments.
 */
export const getAtPath = (source: unknown, path: string): unknown => {
  let current: unknown = source;

  for (const segment of path.split('.')) {
    if (!isPlainObject(current)) return undefined;
    current = current[segment];
  }

  return current;
};

/**
 * Returns a copy of `target` with `value` written at a dotted path, creating
 * the intermediate objects. `undefined` removes the key.
 *
 * @param target - Object to copy.
 * @param path - Dotted path, without array segments.
 * @param value - Value to write.
 */
export const setAtPath = (
  target: PlainObject,
  path: string,
  value: unknown
): PlainObject => {
  const [segment, ...rest] = path.split('.');

  if (segment === undefined) return target;

  if (rest.length === 0) {
    return value === undefined
      ? omitKey(target, segment)
      : { ...target, [segment]: value };
  }

  const child = isPlainObject(target[segment]) ? target[segment] : {};

  return { ...target, [segment]: setAtPath(child, rest.join('.'), value) };
};
