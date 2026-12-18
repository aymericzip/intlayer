'use client';

import { getFlagStore, getHydrationFlags } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { useCallback, useContext } from 'react';
import { DynamicDictionaryCollectorContext } from '../client/dynamicDictionaryCollectorContext';
import { useSyncExternalStoreCompat } from '../useSyncExternalStoreCompat';

const subscribeToFlags = (onStoreChange: () => void) =>
  getFlagStore().subscribe(onStoreChange);

const getFlagValues = () => getFlagStore().getValues();

/**
 * Values rendered on the server and while hydrating. Next.js sends the live
 * values with the HTML (`recordLiveFlags`); elsewhere, the server renders
 * those of the build and the browser hydrates with them.
 */
const useServerFlagValues = (): (() => FlagRegistryValues) => {
  const collector = useContext(DynamicDictionaryCollectorContext);

  return useCallback(() => {
    if (!collector?.recordLiveFlags) return getHydrationFlags();

    const values = getFlagValues() as FlagRegistryValues;

    // The browser hydrates with these values, even if newer ones arrive
    collector.recordLiveFlags(values);

    return values;
  }, [collector]);
};

/**
 * Value of a feature flag declared in `intlayer.config.ts`. Re-renders when
 * this flag changes: live sync (`intlayer live`) or CMS edit.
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
  const getFlagValue = useCallback(() => getFlagStore().getValue(key), [key]);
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
    getFlagValues,
    useServerFlagValues()
  ) as FlagRegistryValues;
