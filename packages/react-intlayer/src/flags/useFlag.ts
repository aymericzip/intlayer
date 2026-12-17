'use client';

import { getFlagStore } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import react, { useCallback, useEffect, useState } from 'react';

type Subscribe = (onStoreChange: () => void) => () => void;

/**
 * `useSyncExternalStore` for React 16/17: re-renders when the snapshot
 * changes after mount.
 */
const useSyncExternalStoreFallback = <Snapshot>(
  subscribe: Subscribe,
  getSnapshot: () => Snapshot
): Snapshot => {
  // Only a trigger: React skips the render while the snapshot is unchanged
  const [, setLastSnapshot] = useState(getSnapshot);

  useEffect(() => {
    const renderOnChange = () => setLastSnapshot(() => getSnapshot());

    const unsubscribe = subscribe(renderOnChange);
    // A change may have landed between the render and the subscription
    renderOnChange();

    return unsubscribe;
  }, [subscribe, getSnapshot]);

  return getSnapshot();
};

// Resolved once at load: React 18+ uses its own, 16/17 the fallback.
const useSyncExternalStore: <Snapshot>(
  subscribe: Subscribe,
  getSnapshot: () => Snapshot,
  getServerSnapshot?: () => Snapshot
) => Snapshot = react.useSyncExternalStore ?? useSyncExternalStoreFallback;

const subscribeToFlags: Subscribe = (onStoreChange) =>
  getFlagStore().subscribe(onStoreChange);

const getFlagValues = () => getFlagStore().getValues();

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
  const getFlagValue = useCallback(() => getFlagStore().getValue(key), [key]);

  return useSyncExternalStore(
    subscribeToFlags,
    getFlagValue,
    getFlagValue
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
  useSyncExternalStore(
    subscribeToFlags,
    getFlagValues,
    getFlagValues
  ) as FlagRegistryValues;
