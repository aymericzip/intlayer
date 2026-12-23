import type { FlagValue, FlagValues } from '@intlayer/types/flag';

/** Called with the new values each time they change. */
export type FlagListener = (values: FlagValues) => void;

/** Current flag values, with change notifications. */
export type FlagStore = {
  /** Current values. Same identity until they change. */
  getValues: () => FlagValues;
  /** Current value of a flag, `undefined` when it is unknown. */
  getValue: (key: string) => FlagValue | undefined;
  /** Replaces the values (live sync) and notifies the listeners on change. */
  setValues: (values: FlagValues) => void;
  /**
   * Tells the listeners that decisions may differ (rules received), with the
   * same values: the snapshot gets a new identity.
   */
  notify: () => void;
  /** Adds a listener; returns its removal. */
  subscribe: (listener: FlagListener) => () => void;
};

export type CreateFlagStoreOptions = {
  /**
   * Values served until `setValues` is called. Read on every `getValues`, so
   * it must keep its identity while the values are unchanged.
   */
  readInitialValues: () => FlagValues;
  /**
   * Started when the first listener subscribes (live sync connection). The
   * returned cleanup runs when the last listener leaves.
   */
  onFirstSubscriber?: (store: FlagStore) => (() => void) | undefined;
  /**
   * Called before each read (`getValues`, `getValue`), without blocking it:
   * starts a refresh whose result lands through `setValues`.
   */
  onRead?: (store: FlagStore) => void;
};

/**
 * Whether two value maps hold the same keys and values.
 *
 * @param previousValues - Values served so far.
 * @param nextValues - Values received.
 */
const areFlagValuesEqual = (
  previousValues: FlagValues,
  nextValues: FlagValues
): boolean => {
  const previousKeys = Object.keys(previousValues);

  return (
    previousKeys.length === Object.keys(nextValues).length &&
    previousKeys.every((key) => previousValues[key] === nextValues[key])
  );
};

/**
 * Creates a store of flag values: compatible with `useSyncExternalStore`,
 * signals and Svelte stores (stable snapshot between two changes).
 *
 * @example
 * ```ts
 * const store = createFlagStore({ readInitialValues: () => ({ beta: false }) });
 * const unsubscribe = store.subscribe((values) => console.log(values.beta));
 * store.setValues({ beta: true }); // logs true
 * ```
 */
export const createFlagStore = ({
  readInitialValues,
  onFirstSubscriber,
  onRead,
}: CreateFlagStoreOptions): FlagStore => {
  const listeners = new Set<FlagListener>();
  let receivedValues: FlagValues | undefined;
  let stopConnection: (() => void) | undefined;

  const readValues = (): FlagValues => receivedValues ?? readInitialValues();

  const getValues = (): FlagValues => {
    onRead?.(store);

    return readValues();
  };

  const store: FlagStore = {
    getValues,
    getValue: (key) => getValues()[key],
    setValues: (values) => {
      if (areFlagValuesEqual(readValues(), values)) return;

      receivedValues = values;

      for (const listener of listeners) listener(values);
    },
    notify: () => {
      receivedValues = { ...readValues() };

      for (const listener of listeners) listener(receivedValues);
    },
    subscribe: (listener) => {
      // One entry per subscription: the same function can subscribe twice
      const entry: FlagListener = (values) => listener(values);

      listeners.add(entry);

      if (listeners.size === 1) stopConnection = onFirstSubscriber?.(store);

      return () => {
        if (!listeners.delete(entry) || listeners.size > 0) return;

        stopConnection?.();
        stopConnection = undefined;
      };
    },
  };

  return store;
};
