import {
  getLiveDictionaryVersion,
  INITIAL_LIVE_VERSION,
  isServerEnvironment,
  subscribeLiveDictionary,
} from '@intlayer/core/live';
import { type Readable, readable } from 'svelte/store';

const initialLiveVersionStore = readable(INITIAL_LIVE_VERSION);

/**
 * Live version of a dictionary key (`intlayer live`): stays at
 * `INITIAL_LIVE_VERSION` on the server and through the hydration of the
 * subscribing component, then follows the changes of the key. Constant when
 * live sync is off (build-time flag).
 *
 * @param key - The dictionary key.
 *
 * @example
 * derived([intlayerStore, createLiveVersionStore(key)], ([$store, $version]) =>
 *   readForRender(() => getDictionary(dictionary, $store.locale), $version)
 * );
 */
export const createLiveVersionStore = (key: string): Readable<number> =>
  process.env.INTLAYER_LIVE_SYNC === 'false'
    ? initialLiveVersionStore
    : readable(INITIAL_LIVE_VERSION, (setVersion) => {
        if (isServerEnvironment()) return;

        const updateVersion = () => setVersion(getLiveDictionaryVersion(key));
        const unsubscribe = subscribeLiveDictionary(key, updateVersion);

        // Hydration renders synchronously: the current version comes after
        queueMicrotask(updateVersion);

        return unsubscribe;
      });
