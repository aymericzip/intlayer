import {
  getLiveDictionaryVersion,
  INITIAL_LIVE_VERSION,
  isServerEnvironment,
  subscribeLiveDictionary,
} from '@intlayer/core/live';
import {
  getCurrentInstance,
  onMounted,
  type Ref,
  shallowRef,
  watch,
} from 'vue';

/**
 * Live version of a dictionary key (`intlayer live`): stays at
 * `INITIAL_LIVE_VERSION` on the server and until mounted, so hydration
 * renders what the server rendered, then follows the changes of the key.
 * Constant when live sync is off (build-time flag).
 *
 * @param getKey - Reactive getter of the dictionary key.
 *
 * @example
 * const liveVersion = useLiveVersion(() => dictionary.key);
 * readForRender(() => getDictionary(dictionary, locale), liveVersion.value);
 */
export const useLiveVersion = (getKey: () => string): Readonly<Ref<number>> => {
  const liveVersion = shallowRef(INITIAL_LIVE_VERSION);

  if (process.env.INTLAYER_LIVE_SYNC === 'false' || isServerEnvironment()) {
    return liveVersion;
  }

  const followKey = () =>
    watch(
      getKey,
      (key, _previousKey, onCleanup) => {
        const updateVersion = () => {
          liveVersion.value = getLiveDictionaryVersion(key);
        };

        onCleanup(subscribeLiveDictionary(key, updateVersion));
        // A change may have landed before the subscription
        updateVersion();
      },
      { immediate: true }
    );

  // In a component, the first render hydrates: follow the key once mounted
  if (getCurrentInstance()) onMounted(followKey);
  else followKey();

  return liveVersion;
};
