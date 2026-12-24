import type { Dictionary } from '@intlayer/types/dictionary';

/** Section of the Studio listing a dictionary. */
export type ContentDashboardKind = 'dictionary' | 'collection' | 'variant';

/** Sections listing a dictionary: a collection item can also be a variant. */
const getDictionaryKinds = ({
  item,
  variant,
}: Pick<Dictionary, 'item' | 'variant'>): ContentDashboardKind[] => {
  const kinds: ContentDashboardKind[] = [];

  if (variant !== undefined) kinds.push('variant');
  if (item !== undefined) kinds.push('collection');

  return kinds.length > 0 ? kinds : ['dictionary'];
};

/**
 * Section a dictionary moved to when a save changed its type, or undefined
 * when it is still listed where it was opened from.
 */
export const getMovedDictionaryKind = (
  previousDictionary: Pick<Dictionary, 'item' | 'variant'> | undefined,
  savedDictionary: Pick<Dictionary, 'item' | 'variant'>,
  currentKind: ContentDashboardKind
): ContentDashboardKind | undefined => {
  if (!previousDictionary) return undefined;

  const savedKinds = getDictionaryKinds(savedDictionary);
  const isTypeUnchanged =
    getDictionaryKinds(previousDictionary).join() === savedKinds.join();

  if (isTypeUnchanged || savedKinds.includes(currentKind)) return undefined;

  return savedKinds[0];
};
