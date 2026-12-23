import { getFlagStore, isDictionaryDrivenByFlag } from '@intlayer/core/flags';
import {
  getCurrentInstance,
  onMounted,
  type Ref,
  shallowRef,
  watch,
} from 'vue';

/** Version before mount: the reads decide like the server render. */
export const FLAG_HYDRATION_VERSION = -1;

/**
 * Version of the flag values a dictionary read follows:
 * `FLAG_HYDRATION_VERSION` until mounted (hydration matches the server
 * render), then a counter bumped on each flag change. Never subscribes for a
 * dictionary no flag drives.
 *
 * Pass `version !== FLAG_HYDRATION_VERSION` to `readDictionaryFlagVariant`.
 *
 * @param getDictionaryKey - Reactive getter of the key of the dictionary read.
 */
export const useFlagVariantVersion = (
  getDictionaryKey: () => string
): Readonly<Ref<number>> => {
  const flagVersion = shallowRef(FLAG_HYDRATION_VERSION);

  if (
    process.env.INTLAYER_FLAG_CONTENT === 'false' ||
    typeof window === 'undefined'
  ) {
    return flagVersion;
  }

  const followKey = () =>
    watch(
      getDictionaryKey,
      (dictionaryKey, _previousKey, onCleanup) => {
        if (!isDictionaryDrivenByFlag(dictionaryKey)) return;

        const bumpVersion = () => {
          flagVersion.value += 1;
        };

        onCleanup(getFlagStore().subscribe(bumpVersion));
        bumpVersion();
      },
      { immediate: true, flush: 'sync' }
    );

  // In a component, the first render hydrates: follow the flags once mounted
  if (getCurrentInstance()) onMounted(followKey);
  else followKey();

  return flagVersion;
};
