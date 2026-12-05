/**
 * Defines `key` on `target` as a value computed on its first read, then kept
 * as a plain writable property.
 *
 * For node members most callers never read (markdown `metadata`), whose
 * computation would otherwise run for every node built.
 *
 * @param target - The object receiving the property.
 * @param key - The property name.
 * @param compute - Computes the value, at most once per target.
 * @returns The target.
 */
export const defineLazyProperty = <Target extends object, Value>(
  target: Target,
  key: PropertyKey,
  compute: () => Value
): Target => {
  const storeValue = (value: Value): void => {
    Object.defineProperty(target, key, {
      value,
      configurable: true,
      enumerable: true,
      writable: true,
    });
  };

  return Object.defineProperty(target, key, {
    configurable: true,
    enumerable: true,
    get: () => {
      const value = compute();

      storeValue(value);

      return value;
    },
    // An assignment replaces the value before it was ever computed
    set: storeValue,
  });
};
