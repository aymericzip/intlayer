import { getFlagStore, getHydrationFlags } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { onMounted, onUnmounted, type Ref, shallowRef } from 'vue';

/**
 * Ref holding `getSnapshot()`, updated when the flag store changes. Subscribed
 * once mounted only: no listener is left behind by a server render.
 *
 * @param getSnapshot - Reads the value from the store.
 */
const useFlagSnapshot = <Snapshot>(
  getSnapshot: () => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Readonly<Ref<Snapshot>> => {
  // Until mounted, the values the server rendered: hydration matches them
  const snapshot = shallowRef(getHydrationSnapshot()) as Ref<Snapshot>;
  let unsubscribe: (() => void) | undefined;

  onMounted(() => {
    const updateSnapshot = () => {
      snapshot.value = getSnapshot();
    };

    unsubscribe = getFlagStore().subscribe(updateSnapshot);
    // A change may have landed between the setup and the subscription
    updateSnapshot();
  });

  onUnmounted(() => {
    unsubscribe?.();
    unsubscribe = undefined;
  });

  return snapshot;
};

/**
 * Value of a feature flag declared in `intlayer.config.ts`, as a ref updated
 * when this flag changes: live sync (`intlayer live`) or CMS edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * const layout = useFlag('pricing-layout'); // Ref<'grid' | 'list'>
 * </script>
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): Readonly<Ref<FlagValueOf<Key>>> =>
  useFlagSnapshot(
    () => getFlagStore().getValue(key) as FlagValueOf<Key>,
    () => getHydrationFlags()[key] as FlagValueOf<Key>
  );

/**
 * Values of every feature flag, by key, as a ref updated when any flag
 * changes.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * const flags = useFlags();
 * </script>
 * ```
 */
export const useFlags = (): Readonly<Ref<FlagRegistryValues>> =>
  useFlagSnapshot(
    () => getFlagStore().getValues() as FlagRegistryValues,
    getHydrationFlags
  );
