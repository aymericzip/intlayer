/**
 * The closest parent of `dottedKey` read with a runtime key
 * (`errors[error.code]`), so `dottedKey` may be read there.
 *
 * @param dottedKey - Content field, e.g. `errors.noActiveTab`.
 * @param dynamicParentKeys - Dotted paths read with a runtime key, `''` for
 * the content root.
 * @returns The closest such parent, or `null` when none covers the field.
 */
export const findDynamicAccessParent = (
  dottedKey: string,
  dynamicParentKeys: Iterable<string>
): string | null => {
  let closestParentKey: string | null = null;

  for (const parentKey of dynamicParentKeys) {
    const isParent = parentKey === '' || dottedKey.startsWith(`${parentKey}.`);

    if (
      isParent &&
      (closestParentKey === null || parentKey.length > closestParentKey.length)
    ) {
      closestParentKey = parentKey;
    }
  }

  return closestParentKey;
};
