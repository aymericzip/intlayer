import { getFlagStore } from '@intlayer/core/flags';
import { type Accessor, createMemo, createSignal, useContext } from 'solid-js';
import {
  IntlayerClientContext,
  type IntlayerValue,
} from '../client/IntlayerProvider';
import { onMounted, runInTransition } from '../solidCompat';

/**
 * Accessor of `getSnapshot()`, re-run by Solid when the snapshot changes: the
 * flag store, or the locale of the provider when `getSnapshot` reads it.
 * Subscribed once mounted only: no listener is left behind by a server
 * render. A version signal tracks the changes, so any snapshot type works
 * with the signal typings of Solid 1 and 2.
 *
 * @param getSnapshot - Reads the value from the store, for a locale.
 * @param getHydrationSnapshot - Reads the value the server rendered.
 */
export const useFlagSnapshot = <Snapshot>(
  getSnapshot: (locale: string | undefined) => Snapshot,
  getHydrationSnapshot: () => Snapshot
): Accessor<Snapshot> => {
  const context: Partial<IntlayerValue> =
    useContext(IntlayerClientContext) ?? {};
  const [version, setVersion] = createSignal(0);

  onMounted(() => {
    const updateVersion = () =>
      // A flag may pick a variant still to load: keep the current one meanwhile
      runInTransition(() =>
        setVersion((previousVersion) => previousVersion + 1)
      );

    const unsubscribe = getFlagStore().subscribe(updateVersion);
    // From the values the server rendered to those of the visitor
    updateVersion();

    return unsubscribe;
  });

  // The memo stops the changes of the other flags
  return createMemo(() =>
    // Until mounted, the values the server rendered: hydration matches them
    version() === 0
      ? getHydrationSnapshot()
      : getSnapshot(context.locale?.() as string | undefined)
  );
};
