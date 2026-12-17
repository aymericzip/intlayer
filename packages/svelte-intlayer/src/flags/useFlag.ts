import { getFlagStore } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { type Readable, readable } from 'svelte/store';

/**
 * Store holding `getSnapshot()`, subscribed to the flag store while the
 * Svelte store has subscribers.
 *
 * @param getSnapshot - Reads the value from the flag store.
 */
const createFlagSnapshotStore = <Snapshot>(
  getSnapshot: () => Snapshot
): Readable<Snapshot> =>
  readable(getSnapshot(), (setSnapshot) => {
    const updateSnapshot = () => setSnapshot(getSnapshot());

    const unsubscribe = getFlagStore().subscribe(updateSnapshot);
    // A change may have landed between the creation and the subscription
    updateSnapshot();

    return unsubscribe;
  });

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as a store
 * updated when this flag changes: live sync (`intlayer live`) or CMS edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```svelte
 * <script>
 *   const layout = useFlag('pricing-layout'); // $layout: 'grid' | 'list'
 * </script>
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): Readable<FlagValueOf<Key>> =>
  createFlagSnapshotStore(
    () => getFlagStore().getValue(key) as FlagValueOf<Key>
  );

/**
 * Values of every feature flag, by key, as a store updated when any flag
 * changes.
 *
 * @example
 * ```svelte
 * <script>
 *   const flags = useFlags(); // $flags
 * </script>
 * ```
 */
export const useFlags = (): Readable<FlagRegistryValues> =>
  createFlagSnapshotStore(
    () => getFlagStore().getValues() as FlagRegistryValues
  );
