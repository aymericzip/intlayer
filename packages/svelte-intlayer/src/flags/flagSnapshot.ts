import { getFlagStore } from '@intlayer/core/flags';
import { type Readable, readable } from 'svelte/store';
import { getStoreLocale, intlayerStore } from '../client/intlayerStore';

/**
 * Store holding `getSnapshot()`, subscribed to the flag store and to the
 * current locale while the Svelte store has subscribers.
 *
 * @param getSnapshot - Reads the value from the flag store, for a locale.
 * @param getHydrationSnapshot - Reads the value the server rendered.
 */
export const createFlagSnapshotStore = <Snapshot>(
  getSnapshot: (locale: string | undefined) => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Readable<Snapshot> =>
  // First the values the server rendered: hydration matches them
  readable(getHydrationSnapshot(), (setSnapshot) => {
    if (typeof window === 'undefined') return;

    let isHydrated = false;
    const updateSnapshot = () => setSnapshot(getSnapshot(getStoreLocale()));

    const unsubscribeFlags = getFlagStore().subscribe(updateSnapshot);
    // A rule may target the locale
    const unsubscribeLocale = intlayerStore.subscribe(() => {
      if (isHydrated) updateSnapshot();
    });
    // After the synchronous hydration of the subscribing component
    queueMicrotask(() => {
      isHydrated = true;
      updateSnapshot();
    });

    return () => {
      unsubscribeFlags();
      unsubscribeLocale();
    };
  });
