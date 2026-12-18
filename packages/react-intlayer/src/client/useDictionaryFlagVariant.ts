'use client';

import {
  getDictionaryFlagKey,
  getFlagStore,
  getHydrationDictionaryFlagVariant,
  getVisitorDictionaryFlagVariant,
} from '@intlayer/core/flags';
import { useCallback, useContext } from 'react';
import { useSyncExternalStoreCompat } from '../useSyncExternalStoreCompat';
import { IntlayerClientContext } from './IntlayerProvider';

const subscribeToFlags = (onStoreChange: () => void) =>
  getFlagStore().subscribe(onStoreChange);

const getNoVariant = (): undefined => undefined;

/**
 * Variant chosen for a dictionary by the feature flag driving it
 * (`experiments.<key>.dictionaries`), for the visitor of the page.
 *
 * The server and the hydration render decide without a visitor (same output
 * on both sides); the visitor's decision applies right after.
 *
 * @param dictionaryKey - Key of the dictionary read.
 * @returns The variant name, or `undefined` for the default entry.
 */
const useFlagDrivenVariant = (dictionaryKey: string): string | undefined => {
  const { locale } = useContext(IntlayerClientContext) ?? {};
  const isDrivenByFlag = getDictionaryFlagKey(dictionaryKey) !== undefined;

  const getVariant = useCallback(
    () =>
      getVisitorDictionaryFlagVariant(dictionaryKey, {
        locale: locale as string | undefined,
      }),
    [dictionaryKey, locale]
  );

  const getServerVariant = useCallback(
    () => getHydrationDictionaryFlagVariant(dictionaryKey),
    [dictionaryKey]
  );

  return useSyncExternalStoreCompat(
    subscribeToFlags,
    isDrivenByFlag ? getVariant : getNoVariant,
    isDrivenByFlag ? getServerVariant : getNoVariant
  );
};

/** Without any flag driving content, the hook is a constant. */
const useNoFlagDrivenVariant = (_dictionaryKey: string): undefined => undefined;

/**
 * Variant chosen for a dictionary by the feature flag driving it. A constant
 * `undefined` (dropped by the bundler) when no flag drives content.
 */
export const useDictionaryFlagVariant: (
  dictionaryKey: string
) => string | undefined =
  process.env.INTLAYER_FLAG_CONTENT === 'false'
    ? useNoFlagDrivenVariant
    : useFlagDrivenVariant;
