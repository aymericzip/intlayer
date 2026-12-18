import { DestroyRef, inject, type Signal, signal } from '@angular/core';
import { getFlagStore, isDictionaryDrivenByFlag } from '@intlayer/core/flags';
import { isServerEnvironment } from '@intlayer/core/live';

/** Version before hydration: the reads decide like the server render. */
export const FLAG_HYDRATION_VERSION = -1;

const hydrationOnlyVersion: Signal<number> = signal(
  FLAG_HYDRATION_VERSION
).asReadonly();

/**
 * Version of the flag values a dictionary read follows:
 * `FLAG_HYDRATION_VERSION` until hydrated (same output as the server render),
 * then a counter bumped on each flag change. A constant for a dictionary no
 * flag drives, so its reads never subscribe.
 *
 * Pass `version !== FLAG_HYDRATION_VERSION` to `readDictionaryFlagVariant`.
 *
 * @param dictionaryKey - Key of the dictionary read.
 */
export const useFlagVariantVersion = (
  dictionaryKey: string
): Signal<number> => {
  if (
    process.env.INTLAYER_FLAG_CONTENT === 'false' ||
    isServerEnvironment() ||
    !isDictionaryDrivenByFlag(dictionaryKey)
  ) {
    return hydrationOnlyVersion;
  }

  const flagVersion = signal(FLAG_HYDRATION_VERSION);
  let version = 0;
  const bumpVersion = () => flagVersion.set(version++);
  const unsubscribe = getFlagStore().subscribe(bumpVersion);

  // The change detection that hydrates runs synchronously: after it
  queueMicrotask(bumpVersion);
  inject(DestroyRef, { optional: true })?.onDestroy(unsubscribe);

  return flagVersion.asReadonly();
};
