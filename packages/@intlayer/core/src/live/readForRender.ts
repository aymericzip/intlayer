import type { Dictionary } from '@intlayer/types/dictionary';
import { readWithLiveMode } from './liveStore';
import { isServerEnvironment } from './liveSyncURL';

/** Live version of a key on the server and until its first change. */
export const INITIAL_LIVE_VERSION = 0;

/**
 * Runs the reads of a component render in the mode that keeps hydration
 * consistent:
 * - server: the build, or the live content when the render sends what it
 *   read with the HTML (`onLiveDictionaryRead`, Next.js);
 * - browser: what the server rendered until the key changes
 *   (`liveVersion` above {@link INITIAL_LIVE_VERSION}), then the live content.
 *
 * @param read - The reads, such as `() => getDictionary(dictionary, locale)`.
 * @param liveVersion - `getLiveDictionaryVersion(key)` as the component
 * rendered it.
 * @param onLiveDictionaryRead - Records a live dictionary the server render
 * read, to send it with the HTML.
 */
export const readForRender = <T>(
  read: () => T,
  liveVersion: number,
  onLiveDictionaryRead?: (dictionary: Dictionary) => void
): T => {
  // Live sync off (build-time flag): drops the live store from the bundle
  if (process.env.INTLAYER_LIVE_SYNC === 'false') return read();

  if (isServerEnvironment()) {
    return onLiveDictionaryRead
      ? readWithLiveMode('live', read, onLiveDictionaryRead)
      : readWithLiveMode('bundle', read);
  }

  return liveVersion === INITIAL_LIVE_VERSION
    ? readWithLiveMode('hydration', read)
    : read();
};

/** Reads of one dictionary key in a component render, and their version. */
export type LiveRead = {
  /** Changes when the live content of the key changes: a memo dependency. */
  liveVersion: number;
  /** Runs the reads of the render (`getDictionary` calls). */
  readForRender: <T>(read: () => T) => T;
};

/** {@link LiveRead} of a build without live sync: reads run as they are. */
export const DIRECT_LIVE_READ: LiveRead = {
  liveVersion: INITIAL_LIVE_VERSION,
  readForRender: (read) => read(),
};
