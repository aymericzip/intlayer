import type { DictionaryAPI } from '@intlayer/api';
import { getConfiguration } from '@intlayer/config/node';
import { getRemoteDictionaries } from '@intlayer/entry/remote';
import type {
  Dictionary,
  DictionaryId,
  DictionaryKey,
} from '@intlayer/types/dictionary';
import { sortAlphabetically } from '../utils/sortAlphabetically';
import { isRemoteDictionariesEnabled } from './isRemoteDictionariesEnabled';
import type { DictionariesStatus } from './loadDictionaries';

export const formatDistantDictionaries = (
  dictionaries: (DictionaryAPI | Dictionary)[]
): Dictionary[] =>
  dictionaries.map((dict) => ({
    ...dict,
    localId: `${dict.key}::remote::${dict.id}`,
    location: 'remote' as const,
  }));

/**
 * Last update of a CMS dictionary, in milliseconds since the epoch.
 * `undefined` for a copy stored without it.
 */
const getUpdateTimestamp = (dictionary: Dictionary): number | undefined => {
  const { updatedAt } = dictionary as Dictionary & {
    updatedAt?: number | string;
  };

  if (typeof updatedAt === 'number') return updatedAt;

  return updatedAt ? new Date(updatedAt).getTime() : undefined;
};

/**
 * Loads the dictionaries of the CMS, fetching only those changed since the
 * stored copies.
 *
 * @param options.knownDictionaries - Copies more recent than the stored ones
 * (ex: held in memory by `intlayer live`), not fetched again while up to date.
 */
export const loadRemoteDictionaries = async (
  configuration = getConfiguration(),
  onStatusUpdate?: (status: DictionariesStatus[]) => void,
  options?: {
    onStartRemoteCheck?: () => void;
    onStopRemoteCheck?: () => void;
    onError?: (error: Error) => void;
    knownDictionaries?: Dictionary[];
  }
): Promise<Dictionary[]> => {
  if (!isRemoteDictionariesEnabled(configuration)) return [];

  // The known copies come last, so they replace the stored ones
  const storedDictionaries = new Map<DictionaryId | undefined, Dictionary>(
    [
      ...Object.values(getRemoteDictionaries(configuration)).flat(),
      ...(options?.knownDictionaries ?? []),
    ].map((dictionary) => [dictionary.id, dictionary])
  );

  try {
    options?.onStartRemoteCheck?.();

    // Lazy: the CMS client is only needed when remote credentials are set
    const { createRemoteDictionaryClient, fetchDistantDictionaries } =
      await import('./remoteDictionaryClient');

    const dictionary = createRemoteDictionaryClient(configuration);

    // Get the list of dictionary keys
    const getDictionariesKeysResult =
      await dictionary.getDictionariesUpdateTimestamp();

    const distantDictionaryUpdateTimeStamp: Record<
      DictionaryId,
      { key: DictionaryKey; updatedAt: number }
    > | null = getDictionariesKeysResult.data;

    if (!distantDictionaryUpdateTimeStamp) {
      throw new Error('No distant dictionaries found');
    }

    const dictionariesIdToFetch = Object.entries(
      distantDictionaryUpdateTimeStamp
    ).filter(([dictionaryId, data]) => {
      // If remote doesn't provide updatedAt, fetch to be safe
      if (!data.updatedAt) return true;

      // If no local cache exists, fetch
      const local = storedDictionaries.get(dictionaryId as DictionaryId);
      if (!local) return true;

      const localUpdatedAt = getUpdateTimestamp(local);

      // If local timestamp missing or older than remote, fetch
      if (typeof localUpdatedAt !== 'number') return true;

      return data.updatedAt > localUpdatedAt;
    });

    const cachedDictionaries: Dictionary[] = [
      ...storedDictionaries.values(),
    ].filter((dictionary) => {
      const remoteUpdatedAt = dictionary.id
        ? distantDictionaryUpdateTimeStamp[dictionary.id]?.updatedAt
        : undefined;

      const localUpdatedAt = getUpdateTimestamp(dictionary);

      // Consider as cached/imported when local exists and is up-to-date or newer
      return (
        typeof localUpdatedAt === 'number' &&
        typeof remoteUpdatedAt === 'number' &&
        localUpdatedAt >= remoteUpdatedAt
      );
    });

    // Report cached as already imported
    if (cachedDictionaries.length > 0) {
      onStatusUpdate?.(
        cachedDictionaries.map((dictionary) => ({
          dictionaryKey: dictionary.key,
          type: 'remote',
          status: 'imported',
        }))
      );
    }

    // Several qualified dictionaries can share a key, so keys are deduplicated:
    // one request per key already returns all of its siblings.
    const orderedDistantDictionaryKeys = [
      ...new Set(dictionariesIdToFetch.map(([, data]) => data.key)),
    ].sort(sortAlphabetically);

    // Report pending for keys to be fetched so totals are visible immediately
    if (orderedDistantDictionaryKeys.length > 0) {
      onStatusUpdate?.(
        orderedDistantDictionaryKeys.map((key) => ({
          dictionaryKey: key,
          type: 'remote',
          status: 'pending',
        }))
      );
    }

    const distantDictionariesData = await fetchDistantDictionaries(
      {
        dictionaryKeys: orderedDistantDictionaryKeys,
        configuration,
      },
      onStatusUpdate
    );

    const distantDictionaries: Dictionary[] = formatDistantDictionaries(
      distantDictionariesData
    );

    // Fetching by key also returns the up-to-date siblings of a stale
    // dictionary, so drop the cached copies the remote just sent back.
    const fetchedDictionaryIds = new Set(
      distantDictionaries.map((dictionary) => dictionary.id)
    );

    const notRefetchedCachedDictionaries = cachedDictionaries.filter(
      (dictionary) => !fetchedDictionaryIds.has(dictionary.id)
    );

    return [...notRefetchedCachedDictionaries, ...distantDictionaries];
  } catch (error) {
    options?.onError?.(error as Error);
    return [];
  } finally {
    options?.onStopRemoteCheck?.();
  }
};
