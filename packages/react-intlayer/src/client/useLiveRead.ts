'use client';

import {
  DIRECT_LIVE_READ,
  getLiveDictionaryVersion,
  INITIAL_LIVE_VERSION,
  type LiveRead,
  readForRender,
  subscribeLiveDictionary,
} from '@intlayer/core/live';
import { useCallback, useContext } from 'react';
import { useSyncExternalStoreCompat } from '../useSyncExternalStoreCompat';
import { DynamicDictionaryCollectorContext } from './dynamicDictionaryCollectorContext';

const getInitialVersion = () => INITIAL_LIVE_VERSION;

const useLiveReadEnabled = (key: string): LiveRead => {
  const collector = useContext(DynamicDictionaryCollectorContext);

  const subscribe = useCallback(
    (onChange: () => void) => subscribeLiveDictionary(key, onChange),
    [key]
  );
  const getVersion = useCallback(() => getLiveDictionaryVersion(key), [key]);

  const liveVersion = useSyncExternalStoreCompat(
    subscribe,
    getVersion,
    getInitialVersion
  );

  return {
    liveVersion,
    // The server render sends what it read, so the browser hydrates the same
    readForRender: (read) =>
      readForRender(read, liveVersion, collector?.live?.resolveDictionary),
  };
};

/**
 * Live sync (`intlayer live`) for the reads of one dictionary key: renders
 * the content the server rendered until the key changes, then re-renders
 * with the live content. A no-op when live sync is off (build-time flag).
 *
 * @param key - The dictionary key.
 *
 * @example
 * const { liveVersion, readForRender } = useLiveRead(dictionary.key);
 * return useMemo(
 *   () => readForRender(() => getDictionary(dictionary, locale)),
 *   [dictionary.key, locale, liveVersion]
 * );
 */
export const useLiveRead: (key: string) => LiveRead =
  process.env.INTLAYER_LIVE_SYNC !== 'false'
    ? useLiveReadEnabled
    : () => DIRECT_LIVE_READ;
