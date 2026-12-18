import { DestroyRef, inject, type Signal, signal } from '@angular/core';
import { getFlagStore } from '@intlayer/core/flags';

/**
 * Signal of `getSnapshot()`, updated when the flag store changes until the
 * injection context is destroyed. Call it in an injection context
 * (constructor, field initializer).
 *
 * @param getSnapshot - Reads the value from the store.
 */
export const useFlagSnapshot = <Snapshot>(
  getSnapshot: () => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Signal<Snapshot> => {
  // First the values the server rendered: hydration matches them
  const snapshot = signal(getHydrationSnapshot());
  const updateSnapshot = () => snapshot.set(getSnapshot());

  const unsubscribe = getFlagStore().subscribe(updateSnapshot);
  // The change detection that hydrates runs synchronously: after it
  queueMicrotask(updateSnapshot);

  inject(DestroyRef, { optional: true })?.onDestroy(unsubscribe);

  return snapshot.asReadonly();
};
