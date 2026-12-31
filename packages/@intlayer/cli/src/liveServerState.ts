import { type FSWatcher, watch } from 'node:fs';
import type { DictionaryAPI } from '@intlayer/api';
import { getAppLogger } from '@intlayer/config/logger';
import {
  isQualifiedDictionaryGroup,
  mergeQualifiedDictionaries,
  normalizeDictionaries,
  toBuiltDictionary,
} from '@intlayer/core/dictionaryManipulator';
import type { LiveState } from '@intlayer/core/live';
import { formatDistantDictionaries } from '@intlayer/engine/build';
import {
  getDictionaryRevision,
  getPathHash,
  withDictionaryRevision,
} from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type {
  Dictionary,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';
import type { FlagDefinitions, FlagValues } from '@intlayer/types/flag';
import { createDictionaryFileReader } from './liveDictionaries';

/** Delay grouping the file events of one build. */
const DISK_CHANGE_DEBOUNCE_MS = 100;

export type MergedDictionary = Dictionary | QualifiedDictionaryGroup;

export type LiveServerState = {
  /** State served on `/state` and `/events`. */
  getState: () => LiveState;
  /** Tag of the state: changes with it. */
  getTag: () => string;
  /** Merged dictionary: the CMS version merged in memory, else `.intlayer`. */
  getDictionary: (key: string) => MergedDictionary | undefined;
  /** Dictionaries whose content changed since the build. */
  getChangedDictionaries: () => Dictionary[];
  /**
   * Revisions differing from those `intlayer live` started with, by key: the
   * build the pages run, as `.intlayer` may be rebuilt since.
   */
  getChangedRevisions: () => Record<string, string>;
  /** Dictionaries of the CMS, as received. */
  getRemoteDictionaries: () => Dictionary[];
  /** Applies dictionaries received from the CMS (changed or added). */
  applyRemoteDictionaries: (
    dictionaries: (DictionaryAPI | Dictionary)[]
  ) => void;
  /**
   * Applies every dictionary of the CMS: those received before and missing now
   * were deleted.
   */
  replaceRemoteDictionaries: (
    dictionaries: (DictionaryAPI | Dictionary)[]
  ) => void;
  /** Applies a dictionary deleted in the CMS. */
  removeRemoteDictionary: (dictionary: DictionaryAPI | Dictionary) => void;
  /** Sets the feature flag values. */
  setFlagValues: (values: FlagValues) => void;
  /** Sets the rules and content of the flags set in the CMS. */
  setFlagDefinitions: (definitions: FlagDefinitions) => void;
  /**
   * Listens to the state changes.
   *
   * @returns The function removing the listener.
   */
  subscribe: (listener: () => void) => () => void;
  /** Follows the rebuilds of `.intlayer` (dev). */
  startWatching: () => void;
  stopWatching: () => void;
};

const getRevision = (dictionary: MergedDictionary): string =>
  dictionary.revision ?? getDictionaryRevision(dictionary);

const sortRecord = <Value>(
  record: Record<string, Value>
): Record<string, Value> =>
  Object.fromEntries(
    Object.entries(record).sort(([firstKey], [secondKey]) =>
      firstKey.localeCompare(secondKey)
    )
  );

/**
 * State of `intlayer live`, held in memory: `.intlayer` is only read, so the
 * application can run on a read-only file system. A CMS change is merged with
 * the local dictionaries of the same key, as `intlayer build` would.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
export const createLiveServerState = (
  configuration: IntlayerConfig
): LiveServerState => {
  const appLogger = getAppLogger(configuration);
  const { dictionariesDir, unmergedDictionariesDir } = configuration.system;
  const dictionaryReader =
    createDictionaryFileReader<MergedDictionary>(dictionariesDir);
  const unmergedDictionaryReader = createDictionaryFileReader<Dictionary[]>(
    unmergedDictionariesDir
  );
  /** CMS dictionaries received, by key then local id (`null`: deleted). */
  const remoteDictionaries = new Map<string, Map<string, Dictionary | null>>();
  /** Dictionaries merged with a CMS version, by key. */
  const mergedInMemory = new Map<string, MergedDictionary>();
  const listeners = new Set<() => void>();
  /**
   * `undefined` until resolved, and left out of the state: a page reading
   * `{}` would drop the values of its build.
   */
  let flagValues: FlagValues | undefined;
  let flagDefinitions: FlagDefinitions = {};
  let currentState: LiveState = { dictionaries: {} };
  let currentTag = '';
  let diskWatcher: FSWatcher | undefined;
  let diskChangeTimer: NodeJS.Timeout | undefined;

  /** Merges the CMS dictionaries of a key with the local ones. */
  const mergeKey = (key: string): MergedDictionary | undefined => {
    const remoteByLocalId =
      remoteDictionaries.get(key) ?? new Map<string, Dictionary | null>();
    const dictionaries = [
      ...[...remoteByLocalId.values()].filter(
        (dictionary): dictionary is Dictionary => dictionary !== null
      ),
      // The stored copy of a received or deleted CMS dictionary is replaced
      ...(unmergedDictionaryReader.read(key) ?? []).filter(
        (storedDictionary) =>
          !storedDictionary.localId ||
          !remoteByLocalId.has(storedDictionary.localId)
      ),
    ];

    if (dictionaries.length === 0) return undefined;

    const mergedDictionary = mergeQualifiedDictionaries(
      normalizeDictionaries(dictionaries, configuration)
    );

    return withDictionaryRevision(toBuiltDictionary(mergedDictionary), true);
  };

  const remergeKeys = (keys: Iterable<string>) => {
    for (const key of keys) {
      const mergedDictionary = mergeKey(key);

      if (mergedDictionary) mergedInMemory.set(key, mergedDictionary);
      else mergedInMemory.delete(key);
    }
  };

  const getDictionaries = (): Record<string, MergedDictionary> => ({
    ...dictionaryReader.readAll(),
    ...Object.fromEntries(mergedInMemory),
  });

  const refreshState = () => {
    // Qualified groups (variants, collections) stay bundled: the browser reads
    // one entry of them, never the group the live routes would send
    const dictionaryRevisions = Object.fromEntries(
      Object.entries(getDictionaries())
        .filter(([, dictionary]) => !isQualifiedDictionaryGroup(dictionary))
        .map(([key, dictionary]) => [key, getRevision(dictionary)])
    );
    const nextState: LiveState = {
      ...(flagValues ? { flags: flagValues } : {}),
      // Left out while empty: pages without CMS rules get the same state
      ...(Object.keys(flagDefinitions).length
        ? { flagDefinitions: sortRecord(flagDefinitions) }
        : {}),
      dictionaries: sortRecord(dictionaryRevisions),
    };
    const nextTag = getPathHash(JSON.stringify(nextState));

    if (nextTag === currentTag) return;

    currentState = nextState;
    currentTag = nextTag;

    for (const listener of listeners) listener();
  };

  const groupByKey = (dictionaries: (DictionaryAPI | Dictionary)[]) => {
    const keys = new Set<string>();

    for (const dictionary of formatDistantDictionaries(dictionaries)) {
      if (!dictionary.localId) continue;

      let remoteByLocalId = remoteDictionaries.get(dictionary.key);

      if (!remoteByLocalId) {
        remoteByLocalId = new Map();
        remoteDictionaries.set(dictionary.key, remoteByLocalId);
      }

      remoteByLocalId.set(dictionary.localId, dictionary);
      keys.add(dictionary.key);
    }

    return keys;
  };

  refreshState();

  const startRevisions = currentState.dictionaries ?? {};

  return {
    getState: () => currentState,
    getTag: () => currentTag,
    getDictionary: (key) =>
      mergedInMemory.get(key) ?? dictionaryReader.read(key),

    getChangedDictionaries: () =>
      [...mergedInMemory].flatMap(([key, dictionary]) => {
        const builtDictionary = dictionaryReader.read(key);

        return isQualifiedDictionaryGroup(dictionary) ||
          (builtDictionary &&
            getRevision(builtDictionary) === getRevision(dictionary))
          ? []
          : [dictionary as Dictionary];
      }),

    getChangedRevisions: () =>
      Object.fromEntries(
        Object.entries(currentState.dictionaries ?? {}).filter(
          ([key, revision]) => startRevisions[key] !== revision
        )
      ),

    getRemoteDictionaries: () =>
      [...remoteDictionaries.values()].flatMap((remoteByLocalId) =>
        [...remoteByLocalId.values()].filter(
          (dictionary): dictionary is Dictionary => dictionary !== null
        )
      ),

    applyRemoteDictionaries: (dictionaries) => {
      remergeKeys(groupByKey(dictionaries));
      refreshState();
    },

    replaceRemoteDictionaries: (dictionaries) => {
      // Kept as absences: the stored copies must not come back
      for (const remoteByLocalId of remoteDictionaries.values()) {
        for (const localId of remoteByLocalId.keys()) {
          remoteByLocalId.set(localId, null);
        }
      }

      remergeKeys(
        new Set([...remoteDictionaries.keys(), ...groupByKey(dictionaries)])
      );
      refreshState();
    },

    removeRemoteDictionary: (dictionary) => {
      const [formattedDictionary] = formatDistantDictionaries([dictionary]);

      if (!formattedDictionary?.localId) return;

      const remoteByLocalId =
        remoteDictionaries.get(dictionary.key) ??
        new Map<string, Dictionary | null>();
      // Kept as an absence: the stored copy must not come back
      remoteByLocalId.set(formattedDictionary.localId, null);
      remoteDictionaries.set(dictionary.key, remoteByLocalId);

      remergeKeys([dictionary.key]);
      refreshState();
    },

    setFlagValues: (values) => {
      flagValues = values;
      refreshState();
    },

    setFlagDefinitions: (definitions) => {
      flagDefinitions = definitions;
      refreshState();
    },

    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },

    startWatching: () => {
      try {
        diskWatcher = watch(dictionariesDir, () => {
          clearTimeout(diskChangeTimer);
          diskChangeTimer = setTimeout(() => {
            // Local siblings may have changed: merge the CMS versions again
            remergeKeys(remoteDictionaries.keys());
            refreshState();
          }, DISK_CHANGE_DEBOUNCE_MS);
        });

        // Without a listener, a watcher error (EMFILE…) would end the process
        diskWatcher.on('error', (error) => {
          appLogger(`Stopped following ${dictionariesDir}: ${String(error)}`, {
            level: 'warn',
          });
          diskWatcher?.close();
          diskWatcher = undefined;
        });
      } catch {
        // No `.intlayer` yet, or no watch support: the state stays as built
      }
    },

    stopWatching: () => {
      clearTimeout(diskChangeTimer);
      diskWatcher?.close();
      diskWatcher = undefined;
    },
  };
};
