import { getDictionaryVariantTagLabels } from '@intlayer/design-system/dictionary-field-editor';
import type { Dictionary } from '@intlayer/types/dictionary';

/**
 * Identifier of a dictionary: its remote ID, or the last segment of its
 * `localId` (the file path) when it only exists locally.
 */
export const getDictionaryIdentifier = (
  dictionary: Pick<Dictionary, 'id' | 'localId'>
): string | undefined =>
  dictionary.id ??
  (dictionary.localId?.split('::').slice(2).join('::') || undefined);

/**
 * Name of a dictionary among those sharing its key: its variant and collection
 * item. Undefined when it declares neither.
 */
export const getDictionaryQualifierLabel = (
  dictionary: Pick<Dictionary, 'variant' | 'item'>
): string | undefined => {
  const labels = getDictionaryVariantTagLabels(dictionary.variant);

  if (dictionary.item !== undefined) {
    labels.push(
      typeof dictionary.item === 'number'
        ? `#${dictionary.item}`
        : dictionary.item
    );
  }

  return labels.join(' · ') || undefined;
};
