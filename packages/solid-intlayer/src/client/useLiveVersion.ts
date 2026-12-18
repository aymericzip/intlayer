import {
  getLiveDictionaryVersion,
  INITIAL_LIVE_VERSION,
  isServerEnvironment,
  subscribeLiveDictionary,
} from '@intlayer/core/live';
import { type Accessor, createSignal } from 'solid-js';
import { createWatchEffect } from '../solidCompat';

const initialLiveVersion: Accessor<number> = () => INITIAL_LIVE_VERSION;

/**
 * Live version of a dictionary key (`intlayer live`): stays at
 * `INITIAL_LIVE_VERSION` on the server and through the first render, so
 * hydration renders what the server rendered, then follows the changes of
 * the key. Constant when live sync is off (build-time flag).
 *
 * @param getKey - Tracked getter of the dictionary key: a dynamic chunk
 * still loading may answer `undefined`.
 *
 * @example
 * const liveVersion = useLiveVersion(() => dictionary.key);
 * createMemo(() => readForRender(() => getDictionary(dictionary), liveVersion()));
 */
export const useLiveVersion = (
  getKey: () => string | undefined
): Accessor<number> => {
  if (process.env.INTLAYER_LIVE_SYNC === 'false' || isServerEnvironment()) {
    return initialLiveVersion;
  }

  const [liveVersion, setLiveVersion] = createSignal(INITIAL_LIVE_VERSION);

  // An effect runs after the render that hydrates
  createWatchEffect(getKey, (key) => {
    if (key === undefined) return;

    const updateVersion = () => setLiveVersion(getLiveDictionaryVersion(key));
    const unsubscribe = subscribeLiveDictionary(key, updateVersion);

    // A change may have landed before the subscription
    updateVersion();

    return unsubscribe;
  });

  return liveVersion;
};
