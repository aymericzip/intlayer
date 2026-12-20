import { getVisitorDictionaryFlagVariant } from '@intlayer/core/flags';
import type { LocalesValues } from '@intlayer/types/module_augmentation';

/**
 * Variant chosen for a dictionary by the feature flag driving it, for the
 * visitor of the page (vanilla renders in the browser only).
 *
 * @param dictionaryKey - Key of the dictionary read.
 * @param locale - Locale of the read.
 */
export const readFlagVariant = (
  dictionaryKey: string,
  locale: LocalesValues
): string | undefined =>
  process.env.INTLAYER_FLAG_CONTENT === 'false'
    ? undefined
    : getVisitorDictionaryFlagVariant(dictionaryKey, {
        locale: locale as string,
      });
