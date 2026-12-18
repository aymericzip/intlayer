import {
  getHydrationDictionaryFlagVariant,
  getVisitorDictionaryFlagVariant,
  isDictionaryDrivenByFlag,
} from '@intlayer/core/flags';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { useCallback } from 'preact/hooks';
import { useFlagSnapshot } from '../flags/flagSnapshot';

/**
 * Variant chosen for a dictionary by the feature flag driving it
 * (`experiments.<key>.dictionaries`): decided without a visitor until mounted (same
 * output as the server render), then for the visitor of the page.
 *
 * @param dictionaryKey - Key of the dictionary read.
 * @param locale - Locale of the provider.
 */
const useFlagDrivenVariant = (
  dictionaryKey: string,
  locale?: LocalesValues
): string | undefined => {
  const isDrivenByFlag = isDictionaryDrivenByFlag(dictionaryKey);

  const getVariant = useCallback(
    () =>
      isDrivenByFlag
        ? getVisitorDictionaryFlagVariant(dictionaryKey, {
            locale: locale as string | undefined,
          })
        : undefined,
    [dictionaryKey, locale, isDrivenByFlag]
  );

  const getHydrationVariant = useCallback(
    () =>
      isDrivenByFlag
        ? getHydrationDictionaryFlagVariant(dictionaryKey)
        : undefined,
    [dictionaryKey, isDrivenByFlag]
  );

  return useFlagSnapshot(getVariant, getHydrationVariant);
};

/** Without any flag driving content, the hook is a constant. */
const useNoFlagDrivenVariant = (
  _dictionaryKey: string,
  _locale?: LocalesValues
): undefined => undefined;

/**
 * Variant chosen for a dictionary by the feature flag driving it. A constant
 * `undefined` (dropped by the bundler) when no flag drives content.
 */
export const useDictionaryFlagVariant: (
  dictionaryKey: string,
  locale?: LocalesValues
) => string | undefined =
  process.env.INTLAYER_FLAG_CONTENT === 'false'
    ? useNoFlagDrivenVariant
    : useFlagDrivenVariant;
