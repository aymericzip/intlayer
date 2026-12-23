import { getFlagStore, getVisitorFlags } from '@intlayer/core/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { getIntlayerClient } from '../client/installIntlayer';

/** Values served to the visitor of the page, the client locale included. */
const getVisitorFlagValues = (): FlagRegistryValues =>
  getVisitorFlags({ locale: getIntlayerClient().locale as string });

/** Current value of a flag, with change notifications. */
export type UseFlagResult<Value> = {
  /** Current value, read on each access. */
  readonly value: Value;
  /**
   * Calls `callback` with the new value each time it changes.
   *
   * @returns Removes the callback.
   */
  subscribe: (callback: (value: Value) => void) => () => void;
};

/**
 * Reads `getSnapshot()` and notifies its changes.
 *
 * @param getSnapshot - Reads the value from the store.
 */
const createFlagSnapshot = <Snapshot>(
  getSnapshot: () => Snapshot
): UseFlagResult<Snapshot> => ({
  get value() {
    return getSnapshot();
  },
  subscribe: (callback) => {
    let lastSnapshot = getSnapshot();

    const notifyOnChange = () => {
      const snapshot = getSnapshot();

      if (Object.is(snapshot, lastSnapshot)) return;

      lastSnapshot = snapshot;
      callback(snapshot);
    };

    const unsubscribeFlags = getFlagStore().subscribe(notifyOnChange);
    // A rule may target the locale
    const unsubscribeLocale = getIntlayerClient().subscribe(notifyOnChange);

    return () => {
      unsubscribeFlags();
      unsubscribeLocale();
    };
  },
});

/**
 * Value of a feature flag declared in `intlayer.config.ts`, and a
 * `subscribe` function to react to its changes: Live Content (`intlayer live`)
 * or an Intlayer Studio edit.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```ts
 * const layout = useFlag('pricing-layout');
 *
 * table.className = layout.value;
 * layout.subscribe((value) => {
 *   table.className = value;
 * });
 * ```
 */
export const useFlag = <Key extends FlagKey>(
  key: Key
): UseFlagResult<FlagValueOf<Key>> =>
  createFlagSnapshot(() => getVisitorFlagValues()[key] as FlagValueOf<Key>);

/**
 * Values of every feature flag, by key, and a `subscribe` function to react
 * to any change.
 *
 * @example
 * ```ts
 * const flags = useFlags();
 * flags.subscribe((values) => render(values));
 * ```
 */
export const useFlags = (): UseFlagResult<FlagRegistryValues> =>
  createFlagSnapshot(getVisitorFlagValues);
