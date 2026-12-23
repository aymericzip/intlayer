import { getFlagStore } from '@intlayer/core/flags';
import { onMounted, onUnmounted, type Ref, shallowRef, watch } from 'vue';
import { injectIntlayerProvider } from '../client/useDictionary';

/**
 * Ref holding `getSnapshot()`, updated when the flag store or the locale of
 * the provider changes. Subscribed once mounted only: no listener is left
 * behind by a server render.
 *
 * @param getSnapshot - Reads the value from the store, for a locale.
 * @param getHydrationSnapshot - Reads the value the server rendered.
 */
export const useFlagSnapshot = <Snapshot>(
  getSnapshot: (locale: string | undefined) => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Readonly<Ref<Snapshot>> => {
  const intlayer = injectIntlayerProvider();
  // Until mounted, the values the server rendered: hydration matches them
  const snapshot = shallowRef(getHydrationSnapshot()) as Ref<Snapshot>;
  let unsubscribe: (() => void) | undefined;

  onMounted(() => {
    const updateSnapshot = () => {
      snapshot.value = getSnapshot(intlayer?.locale.value);
    };

    unsubscribe = getFlagStore().subscribe(updateSnapshot);
    // A change may have landed between the setup and the subscription
    updateSnapshot();
    // A rule may target the locale
    watch(() => intlayer?.locale.value, updateSnapshot, { flush: 'sync' });
  });

  onUnmounted(() => {
    unsubscribe?.();
    unsubscribe = undefined;
  });

  return snapshot;
};
