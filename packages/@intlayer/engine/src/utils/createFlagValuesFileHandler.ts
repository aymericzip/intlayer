import { basename } from 'node:path';
import { FLAGS_VALUES_FILE_NAME } from '@intlayer/config/utils';

/** Event of `@parcel/watcher`. */
type WatcherEvent = { type: 'create' | 'update' | 'delete'; path: string };

/** Delay grouping the file events of one write of `flags.json`. */
export const FLAG_VALUES_DEBOUNCE_MS = 100;

/**
 * Handler of a `flagsDir` subscription: calls `onValuesFileChange` once per
 * write of `flags.json` (debounced), never on its deletion or on other files.
 *
 * @param onValuesFileChange - Rewrites the entry holding the values.
 * @param debounceMs - Delay grouping the events of one write.
 * @returns The handler, and the cancellation of a pending call.
 */
export const createFlagValuesFileHandler = (
  onValuesFileChange: () => void,
  debounceMs: number = FLAG_VALUES_DEBOUNCE_MS
): {
  handleEvents: (error: Error | null, events: WatcherEvent[]) => void;
  cancel: () => void;
} => {
  let pendingTimer: ReturnType<typeof setTimeout> | undefined;

  const cancel = () => {
    clearTimeout(pendingTimer);
    pendingTimer = undefined;
  };

  return {
    handleEvents: (error, events) => {
      if (error) return;

      const isValuesFileWrite = events.some(
        (event) =>
          event.type !== 'delete' &&
          basename(event.path) === FLAGS_VALUES_FILE_NAME
      );
      if (!isValuesFileWrite) return;

      cancel();
      pendingTimer = setTimeout(() => {
        pendingTimer = undefined;
        onValuesFileChange();
      }, debounceMs);
    },
    cancel,
  };
};
