import {
  computed,
  DestroyRef,
  inject,
  type Signal,
  signal,
} from '@angular/core';
import { getFlagStore } from '@intlayer/core/flags';
import { injectIntlayerProvider } from '../client/intlayerToken';

/**
 * Signal of `getSnapshot()`, updated when the flag store or the locale of the
 * provider changes, until the injection context is destroyed. Call it in an
 * injection context (constructor, field initializer).
 *
 * @param getSnapshot - Reads the value from the store, for a locale.
 * @param getHydrationSnapshot - Reads the value the server rendered.
 */
export const useFlagSnapshot = <Snapshot>(
  getSnapshot: (locale: string | undefined) => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Signal<Snapshot> => {
  const intlayer = injectIntlayerProvider();
  const version = signal(0);
  const updateVersion = () =>
    version.update((previousVersion) => previousVersion + 1);

  const unsubscribe = getFlagStore().subscribe(updateVersion);
  // The change detection that hydrates runs synchronously: after it
  queueMicrotask(updateVersion);

  inject(DestroyRef, { optional: true })?.onDestroy(unsubscribe);

  return computed(() =>
    // First the values the server rendered: hydration matches them
    version() === 0
      ? getHydrationSnapshot()
      : getSnapshot(intlayer?.locale() as string | undefined)
  );
};
