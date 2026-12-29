import { getLiveSyncBaseURL, LIVE_DATABASE_HEADER } from '@intlayer/core/live';
import { createBackendRequester } from './createBackendRequester';
import { createRecordReaders, type RecordReaders } from './createRecordReaders';

/** Time without a try after `intlayer live` did not answer. */
const RETRY_DELAY_MS = 60_000;

/** Answer of another server than `intlayer live`, or none. */
class LiveUnavailableError extends Error {}

/**
 * Sends the anonymous reads to `intlayer live`, which caches them, and the
 * others to the backend: the records of a signed-in user are never shared.
 *
 * @param backendReaders - Readers of the backend, used when `intlayer live` does
 * not answer.
 * @param isSignedIn - Whether the reads carry the token of a user.
 */
export const createLiveRecordReaders = (
  backendReaders: RecordReaders,
  isSignedIn: () => Promise<boolean>
): RecordReaders => {
  const baseURL = getLiveSyncBaseURL();

  if (!baseURL) return backendReaders;

  let retryAt = 0;
  const liveReaders = createRecordReaders(
    createBackendRequester({
      backendURL: baseURL,
      access: 'public',
      // `intlayer live` reads with the token of the project
      getAuthorizationHeaders: () => ({}),
      fetch: (async (input, init) => {
        const response = await fetch(input, init).catch(() => undefined);

        if (!response?.headers.has(LIVE_DATABASE_HEADER)) {
          retryAt = Date.now() + RETRY_DELAY_MS;
          throw new LiveUnavailableError();
        }

        return response;
      }) as typeof fetch,
    })
  );

  const read = async <Result>(
    run: (readers: RecordReaders) => Promise<Result>
  ): Promise<Result> => {
    if (Date.now() >= retryAt && !(await isSignedIn())) {
      try {
        return await run(liveReaders);
      } catch (error) {
        if (!(error instanceof LiveUnavailableError)) throw error;
      }
    }

    return run(backendReaders);
  };

  return {
    getRecord: (...readArguments) =>
      read((readers) => readers.getRecord(...readArguments)),
    queryRecords: (...queryArguments) =>
      read((readers) => readers.queryRecords(...queryArguments)),
  };
};
