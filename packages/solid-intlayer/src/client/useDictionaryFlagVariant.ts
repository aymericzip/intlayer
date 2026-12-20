import {
  getFlagStore,
  isDictionaryDrivenByFlag,
  readDictionaryFlagVariant,
} from '@intlayer/core/flags';
import type { FlagValues } from '@intlayer/types/flag';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { Accessor } from 'solid-js';
import { useFlagSnapshot } from '../flags/flagSnapshot';

/** Read of a dictionary no flag drives. */
const getNoVariant = (): undefined => undefined;

const getFlagValues = (): FlagValues => getFlagStore().getValues();

/** Before mount: no values, so the read decides like the server render. */
const getNoFlagValues = (): undefined => undefined;

/**
 * Variant chosen for a dictionary by the feature flag driving it
 * (`experiments.<key>.dictionaries`), as an accessor: decided without a visitor until
 * mounted (same output as the server render), then for the visitor. Read it
 * inside a memo: it also tracks the locale, so a locale switch decides again.
 *
 * The key is only read by the accessor, inside the memo: a dictionary still
 * loading (Solid 2 async value) cannot be read untracked.
 *
 * @param getDictionaryKey - Key of the dictionary read.
 * @param getLocale - Locale of the provider.
 * @param knownDictionaryKey - Key when known up front: a dictionary no flag
 * drives then never subscribes.
 */
export const useDictionaryFlagVariant = (
  getDictionaryKey: () => string,
  getLocale: () => LocalesValues | undefined,
  knownDictionaryKey?: string
): Accessor<string | undefined> => {
  if (
    process.env.INTLAYER_FLAG_CONTENT === 'false' ||
    (knownDictionaryKey !== undefined &&
      !isDictionaryDrivenByFlag(knownDictionaryKey))
  ) {
    return getNoVariant;
  }

  const flagValues = useFlagSnapshot<FlagValues | undefined>(
    getFlagValues,
    getNoFlagValues
  );

  return () =>
    readDictionaryFlagVariant(
      getDictionaryKey(),
      flagValues() !== undefined,
      getLocale() as string | undefined
    );
};
