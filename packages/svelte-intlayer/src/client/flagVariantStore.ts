import { getFlagStore, isDictionaryDrivenByFlag } from '@intlayer/core/flags';
import { type Readable, readable } from 'svelte/store';

/** Version before mount: the reads decide like the server render. */
export const FLAG_HYDRATION_VERSION = -1;

/** Store of the dictionaries no flag drives: never changes. */
const hydrationOnlyStore = readable(FLAG_HYDRATION_VERSION);

/**
 * Version of the flag values a dictionary read follows:
 * `FLAG_HYDRATION_VERSION` until mounted (hydration matches the server
 * render), then a counter bumped on each flag change. A constant store for a
 * dictionary no flag drives, so its reads never subscribe.
 *
 * Pass `version !== FLAG_HYDRATION_VERSION` to `readDictionaryFlagVariant`.
 *
 * @param dictionaryKey - Key of the dictionary read.
 */
export const createFlagVariantVersionStore = (
  dictionaryKey: string
): Readable<number> => {
  if (
    process.env.INTLAYER_FLAG_CONTENT === 'false' ||
    !isDictionaryDrivenByFlag(dictionaryKey)
  ) {
    return hydrationOnlyStore;
  }

  return readable(FLAG_HYDRATION_VERSION, (setVersion) => {
    if (typeof window === 'undefined') return;

    let version = 0;
    const bumpVersion = () => setVersion(version++);
    const unsubscribe = getFlagStore().subscribe(bumpVersion);

    // After the synchronous hydration of the subscribing component
    queueMicrotask(bumpVersion);

    return unsubscribe;
  });
};
