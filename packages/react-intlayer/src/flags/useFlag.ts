'use client';

import {
  decideFlagValues,
  EMPTY_FLAG_CONTEXT,
  getDecidedHydrationFlags,
  getFlagStore,
  getVisitorFlags,
} from '@intlayer/core/flags';
import type { FlagValues } from '@intlayer/types/flag';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { useCallback, useContext } from 'react';
import { DynamicDictionaryCollectorContext } from '../client/dynamicDictionaryCollectorContext';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useSyncExternalStoreCompat } from '../useSyncExternalStoreCompat';

const subscribeToFlags = (onStoreChange: () => void) =>
  getFlagStore().subscribe(onStoreChange);

const getFlagValues = () => getFlagStore().getValues();

/**
 * Values rendered on the server and while hydrating. Next.js sends the live
 * values with the HTML (`recordLiveFlags`); elsewhere, the server renders
 * those of the build and the browser hydrates with them. Both sides decide
 * the rules without a visitor, so they render alike.
 */
const useServerFlagValues = (): (() => FlagRegistryValues) => {
  const collector = useContext(DynamicDictionaryCollectorContext);

  return useCallback(() => {
    if (!collector?.recordLiveFlags) return getDecidedHydrationFlags();

    const values = getFlagValues() as FlagRegistryValues;

    // The browser hydrates with these values, even if newer ones arrive
    collector.recordLiveFlags(values);

    return decideFlagValues(
      values as FlagValues,
      EMPTY_FLAG_CONTEXT
    ) as FlagRegistryValues;
  }, [collector]);
};

/**
 * Values served to the visitor of the page, the provider locale included.
 */
const useVisitorFlagValues = (): (() => FlagRegistryValues) => {
  const { locale } = useContext(IntlayerClientContext) ?? {};

  return useCallback(
    () => getVisitorFlags({ locale: locale as string | undefined }),
    [locale]
  );
};

/**
 * Value of a feature flag declared in `intlayer.config.ts`. Re-renders when
 * this flag changes: Live Content (`intlayer live`) or an Intlayer Studio edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```tsx
 * const layout = useFlag('pricing-layout'); // 'grid' | 'list'
 * ```
 */
export const useFlag = <Key extends FlagKey>(key: Key): FlagValueOf<Key> => {
  const getServerFlagValues = useServerFlagValues();
  const getVisitorFlagValues = useVisitorFlagValues();
  const getFlagValue = useCallback(
    () => getVisitorFlagValues()[key],
    [getVisitorFlagValues, key]
  );
  const getServerFlagValue = useCallback(
    () => getServerFlagValues()[key],
    [getServerFlagValues, key]
  );

  return useSyncExternalStoreCompat(
    subscribeToFlags,
    getFlagValue,
    getServerFlagValue
  ) as FlagValueOf<Key>;
};

/**
 * Values of every feature flag, by key. Re-renders when any flag changes.
 *
 * @example
 * ```tsx
 * const flags = useFlags();
 * ```
 */
export const useFlags = (): FlagRegistryValues =>
  useSyncExternalStoreCompat(
    subscribeToFlags,
    useVisitorFlagValues(),
    useServerFlagValues()
  ) as FlagRegistryValues;
