import { DestroyRef, inject, type Signal, signal } from '@angular/core';
import {
  getLiveDictionaryVersion,
  INITIAL_LIVE_VERSION,
  isServerEnvironment,
  subscribeLiveDictionary,
} from '@intlayer/core/live';

const initialLiveVersion: Signal<number> =
  signal(INITIAL_LIVE_VERSION).asReadonly();

/**
 * Live version of a dictionary key (`intlayer live`): stays at
 * `INITIAL_LIVE_VERSION` on the server and through the change detection that
 * hydrates, then follows the changes of the key. Constant when live sync is
 * off (build-time flag). Call it in an injection context.
 *
 * @param key - The dictionary key.
 *
 * @example
 * const liveVersion = useLiveVersion(dictionary.key);
 * computed(() => readForRender(() => getDictionary(dictionary), liveVersion()));
 */
export const useLiveVersion = (key: string): Signal<number> => {
  if (process.env.INTLAYER_LIVE_SYNC === 'false' || isServerEnvironment()) {
    return initialLiveVersion;
  }

  const liveVersion = signal(INITIAL_LIVE_VERSION);
  const updateVersion = () => liveVersion.set(getLiveDictionaryVersion(key));
  const unsubscribe = subscribeLiveDictionary(key, updateVersion);

  // The change detection that hydrates runs synchronously: after it
  queueMicrotask(updateVersion);
  inject(DestroyRef, { optional: true })?.onDestroy(unsubscribe);

  return liveVersion.asReadonly();
};
