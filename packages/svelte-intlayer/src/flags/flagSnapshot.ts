import { getFlagStore } from '@intlayer/core/flags';
import { type Readable, readable } from 'svelte/store';

/**
 * Store holding `getSnapshot()`, subscribed to the flag store while the
 * Svelte store has subscribers.
 *
 * @param getSnapshot - Reads the value from the flag store.
 */
export const createFlagSnapshotStore = <Snapshot>(
  getSnapshot: () => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Readable<Snapshot> =>
  // First the values the server rendered: hydration matches them
  readable(getHydrationSnapshot(), (setSnapshot) => {
    if (typeof window === 'undefined') return;

    const updateSnapshot = () => setSnapshot(getSnapshot());

    const unsubscribe = getFlagStore().subscribe(updateSnapshot);
    // After the synchronous hydration of the subscribing component
    queueMicrotask(updateSnapshot);

    return unsubscribe;
  });
