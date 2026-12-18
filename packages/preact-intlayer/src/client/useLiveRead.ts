import {
  DIRECT_LIVE_READ,
  getLiveDictionaryVersion,
  INITIAL_LIVE_VERSION,
  type LiveRead,
  readForRender,
  subscribeLiveDictionary,
} from '@intlayer/core/live';
import { useEffect, useState } from 'preact/hooks';

const useLiveReadEnabled = (key: string): LiveRead => {
  const [liveVersion, setLiveVersion] = useState(INITIAL_LIVE_VERSION);

  useEffect(() => {
    const renderOnChange = () => setLiveVersion(getLiveDictionaryVersion(key));
    const unsubscribe = subscribeLiveDictionary(key, renderOnChange);

    // A change may have landed before the subscription
    renderOnChange();

    return unsubscribe;
  }, [key]);

  return {
    liveVersion,
    readForRender: (read) => readForRender(read, liveVersion),
  };
};

/**
 * Live sync (`intlayer live`) for the reads of one dictionary key: renders
 * what the server rendered until the key changes, then the live content.
 * A no-op when live sync is off (build-time flag).
 *
 * @param key - The dictionary key.
 */
export const useLiveRead: (key: string) => LiveRead =
  process.env.INTLAYER_LIVE_SYNC !== 'false'
    ? useLiveReadEnabled
    : () => DIRECT_LIVE_READ;
