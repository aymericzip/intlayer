import {
  getNodeContent,
  isNodeOfType,
  PLURAL,
  setNodeContent,
} from '@intlayer/types/nodeType';

/**
 * The part of a value every locale must hold, used to compare the structure of
 * two translations. The CLDR forms of a plural differ between languages
 * (Japanese only has `other`, English adds `one`), so a plural is reduced to
 * `other`, the form they all require.
 *
 * @param value - Content of a locale, or any value below it.
 */
export const getComparableContent = (value: unknown): unknown => {
  if (!isNodeOfType(value, PLURAL)) return value;

  const forms = getNodeContent(value, PLURAL);

  if (typeof forms !== 'object' || forms === null) return value;

  return setNodeContent(value, PLURAL, {
    other: (forms as Record<string, unknown>).other,
  });
};
