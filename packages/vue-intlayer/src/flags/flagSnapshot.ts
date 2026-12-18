import { getFlagStore } from '@intlayer/core/flags';
import { onMounted, onUnmounted, type Ref, shallowRef } from 'vue';

/**
 * Ref holding `getSnapshot()`, updated when the flag store changes. Subscribed
 * once mounted only: no listener is left behind by a server render.
 *
 * @param getSnapshot - Reads the value from the store.
 */
export const useFlagSnapshot = <Snapshot>(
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
