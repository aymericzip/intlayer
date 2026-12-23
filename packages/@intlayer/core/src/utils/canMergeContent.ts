import { getContentNodeType, NESTED } from '@intlayer/types/nodeType';

/**
 * Whether two content values can be merged key by key: both plain, or both
 * nodes of the same type. Merging two types would give an object holding two
 * node keys (`{ $md, $html }`), read as whichever plugin runs first. A nested
 * node is a reference: its `$path` only makes sense with its own dictionary.
 *
 * @param target - Value that takes precedence.
 * @param source - Value completing it.
 */
export const canMergeContent = (target: unknown, source: unknown): boolean => {
  const targetType = getContentNodeType(target);

  return targetType !== NESTED && targetType === getContentNodeType(source);
};
