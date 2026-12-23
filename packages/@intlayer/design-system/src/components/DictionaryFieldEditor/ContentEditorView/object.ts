/**
 * Renames a key of an object, keeping its position among the entries. The
 * object is returned unchanged when another entry already holds the new key,
 * so a rename never overwrites a sibling.
 *
 * @param record - The original object.
 * @param oldKey - The key to rename.
 * @param newKey - The name replacing it.
 * @returns A copy with the renamed key, or `record` itself when nothing changes.
 */
export const renameKey = <Value extends object>(
  record: Value,
  oldKey: keyof Value,
  newKey: string
): Value => {
  if (newKey === oldKey || Object.hasOwn(record, newKey)) return record;

  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [
      key === oldKey ? newKey : key,
      value,
    ])
  ) as Value;
};

/**
 * First free key of an object: `baseKey`, else `baseKey (1)`, `baseKey (2)`…
 */
export const getAvailableKey = (record: object, baseKey: string): string => {
  let key = baseKey;

  for (let index = 1; Object.hasOwn(record, key); index++) {
    key = `${baseKey} (${index})`;
  }

  return key;
};
