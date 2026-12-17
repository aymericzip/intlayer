import { getFlagStore } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { useCallback, useEffect, useState } from 'preact/hooks';

/**
 * Subscribes the component to the flag store and returns `getSnapshot()`,
 * re-rendering when it changes. Subscribed after mount only: no listener is
 * left behind by a server render.
 *
 * @param getSnapshot - Reads the value from the store; stable between renders.
 */
const useFlagSnapshot = <Snapshot>(getSnapshot: () => Snapshot): Snapshot => {
  // Only a trigger: Preact skips the render while the snapshot is unchanged
  const [, setLastSnapshot] = useState(getSnapshot);

  useEffect(() => {
    const renderOnChange = () => setLastSnapshot(() => getSnapshot());

    const unsubscribe = getFlagStore().subscribe(renderOnChange);
    // A change may have landed between the render and the subscription
    renderOnChange();

    return unsubscribe;
  }, [getSnapshot]);

  return getSnapshot();
};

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

  return useFlagSnapshot(getFlagValue) as FlagValueOf<Key>;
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
  useFlagSnapshot(getFlagValues) as FlagRegistryValues;
