import { getFlagStore, getHydrationFlags } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { type Accessor, createSignal } from 'solid-js';
import { onMounted } from '../solidCompat';

/**
 * Accessor of `getSnapshot()`, re-run by Solid when the snapshot changes.
 * Subscribed once mounted only: no listener is left behind by a server
 * render. A version signal tracks the changes, so any snapshot type works
 * with the signal typings of Solid 1 and 2.
 *
 * @param getSnapshot - Reads the value from the store.
 */
const useFlagSnapshot = <Snapshot>(
  getSnapshot: () => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Accessor<Snapshot> => {
  const [version, setVersion] = createSignal(0);
  // Until mounted, the values the server rendered: hydration matches them
  let isMounted = false;
  let lastSnapshot = getHydrationSnapshot();

  onMounted(() => {
    isMounted = true;

    const updateOnChange = () => {
      const snapshot = getSnapshot();

      if (Object.is(snapshot, lastSnapshot)) return;

      lastSnapshot = snapshot;
      setVersion((previousVersion) => previousVersion + 1);
    };

    const unsubscribe = getFlagStore().subscribe(updateOnChange);
    // A change may have landed between the setup and the subscription
    updateOnChange();

    return unsubscribe;
  });

  return () => {
    version();

    return isMounted ? getSnapshot() : getHydrationSnapshot();
  };
};

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as an accessor
 * updated when this flag changes: live sync (`intlayer live`) or CMS edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```tsx
 * const layout = useFlag('pricing-layout'); // layout(): 'grid' | 'list'
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): Accessor<FlagValueOf<Key>> =>
  useFlagSnapshot(
    () => getFlagStore().getValue(key) as FlagValueOf<Key>,
    () => getHydrationFlags()[key] as FlagValueOf<Key>
  );

/**
 * Values of every feature flag, by key, as an accessor updated when any flag
 * changes.
 *
 * @example
 * ```tsx
 * const flags = useFlags(); // flags()
 * ```
 */
export const useFlags = (): Accessor<FlagRegistryValues> =>
  useFlagSnapshot(
    () => getFlagStore().getValues() as FlagRegistryValues,
    getHydrationFlags
  );
