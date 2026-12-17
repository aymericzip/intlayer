import { editor } from '@intlayer/config/built';
import { getFlags as readFlagEntry } from '@intlayer/entry/flags';
import type {
  FlagKey,
  FlagRegistryValues,
  FlagValueOf,
} from '@intlayer/types/module_augmentation';
import { connectFlagLiveSync } from './connectFlagLiveSync';
import {
  createFlagStore,
  type FlagListener,
  type FlagStore,
} from './createFlagStore';
import { createFlagRefresh } from './refreshFlagValues';

let flagStore: FlagStore | undefined;

/**
 * Store of the process: values of `.intlayer` (through
 * `@intlayer/entry/flags`), replaced by the values of `intlayer live` when
 * `editor.liveSync` is enabled. A bundle holds the values of its build, so:
 * - in a browser, the live sync stream is opened while someone listens;
 * - on a server, each read refreshes the values in the background (at most
 *   one request per second), so server rendering follows the CMS too.
 */
export const getFlagStore = (): FlagStore => {
  if (flagStore) return flagStore;

  const liveSyncURL =
    editor?.liveSync && editor.liveSyncURL ? editor.liveSyncURL : undefined;
  const isServer = typeof window === 'undefined';
  let refreshFromLiveServer: (() => void) | undefined;

  flagStore = createFlagStore({
    readInitialValues: () => readFlagEntry(),
    onFirstSubscriber: (store) =>
      liveSyncURL
        ? connectFlagLiveSync(liveSyncURL, store.setValues)
        : undefined,
    onRead:
      liveSyncURL && isServer
        ? (store) => {
            refreshFromLiveServer ??= createFlagRefresh(
              liveSyncURL,
              store.setValues
            );
            refreshFromLiveServer();
          }
        : undefined,
  });

  return flagStore;
};

/**
 * Current value of a feature flag declared in `intlayer.config.ts`.
 *
 * @param key - Key of the flag.
 *
 * @example
 * ```ts
 * if (getFlag('new-checkout')) renderNewCheckout();
 * ```
 */
export const getFlag = <Key extends FlagKey>(key: Key): FlagValueOf<Key> =>
  getFlagStore().getValue(key) as FlagValueOf<Key>;

/** Current values of every feature flag, by key. */
export const getFlags = (): FlagRegistryValues =>
  getFlagStore().getValues() as FlagRegistryValues;

/**
 * Calls `listener` with the new values each time a flag changes (live sync).
 * The first subscription opens the live sync connection, the last
 * unsubscription closes it.
 *
 * @param listener - Called with every value, by key.
 * @returns Removes the listener.
 */
export const subscribeFlags = (
  listener: (values: FlagRegistryValues) => void
): (() => void) => getFlagStore().subscribe(listener as FlagListener);
