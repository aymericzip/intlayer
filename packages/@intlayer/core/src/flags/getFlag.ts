import { getFlags as readFlagEntry } from '@intlayer/entry/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { onServerLiveRead, retainLiveConnection } from '../live/liveConnection';
import {
  getLiveFlagValues,
  getTransferredFlagValues,
  subscribeLiveState,
} from '../live/liveStore';
import { getLiveSyncBaseURL, isServerEnvironment } from '../live/liveSyncURL';
import { readPendingLiveTransfer } from '../live/liveTransfer';
import {
  createFlagStore,
  type FlagListener,
  type FlagStore,
} from './createFlagStore';

let flagStore: FlagStore | undefined;

/** Store following the values of `intlayer live`. */
const createLiveFlagStore = (): FlagStore => {
  const store = createFlagStore({
    readInitialValues: () => readFlagEntry(),
    onFirstSubscriber: retainLiveConnection,
    onRead: isServerEnvironment() ? onServerLiveRead : undefined,
  });

  subscribeLiveState(({ flags }) => {
    if (flags) store.setValues(flags);
  });

  if (!isServerEnvironment()) readPendingLiveTransfer();

  const liveValues = getLiveFlagValues();
  if (liveValues) store.setValues(liveValues);

  return store;
};

/**
 * Store of the process: values of `.intlayer` (through
 * `@intlayer/entry/flags`), replaced by the values of `intlayer live` when
 * `editor.liveSync` is enabled. A bundle holds the values of its build, so:
 * - in a browser, the live connection stays open while someone listens;
 * - on a server, reads keep the values in step (see `onServerLiveRead`).
 */
export const getFlagStore = (): FlagStore => {
  // The condition reads the build-time flag directly, so a build without
  // live sync drops the live store and its connection
  flagStore ??=
    process.env.INTLAYER_LIVE_SYNC !== 'false' && getLiveSyncBaseURL()
      ? createLiveFlagStore()
      : createFlagStore({ readInitialValues: () => readFlagEntry() });

  return flagStore;
};

/** Flag values of the build (`.intlayer`), whatever live sync received. */
export const getBundledFlags = (): FlagRegistryValues =>
  readFlagEntry() as FlagRegistryValues;

/** Flag values the server render sent, else those of the build. */
const readTransferredFlags = (): FlagRegistryValues => {
  readPendingLiveTransfer();

  return (getTransferredFlagValues() ??
    getBundledFlags()) as FlagRegistryValues;
};

/**
 * Values a component renders before it is mounted: on a server, those of the
 * build (the browser hydrates with them); in the browser, those the server
 * render sent, else those of the build. Never what arrived since.
 */
export const getHydrationFlags = (): FlagRegistryValues =>
  // An expression, so a build without live sync drops the transfer reader
  process.env.INTLAYER_LIVE_SYNC === 'false' || isServerEnvironment()
    ? getBundledFlags()
    : readTransferredFlags();

/**
 * Current value of a feature flag.
 *
 * @example
 * if (getFlag('new-checkout')) renderNewCheckout();
 */
export const getFlag = <Key extends FlagKey>(key: Key): FlagValueOf<Key> =>
  getFlagStore().getValue(key) as FlagValueOf<Key>;

/** Current values of every feature flag. */
export const getFlags = (): FlagRegistryValues =>
  getFlagStore().getValues() as FlagRegistryValues;

/**
 * Listens to the changes of the flag values.
 *
 * @returns The function removing the listener.
 */
export const subscribeFlags = (
  listener: (values: FlagRegistryValues) => void
): (() => void) => getFlagStore().subscribe(listener as FlagListener);
