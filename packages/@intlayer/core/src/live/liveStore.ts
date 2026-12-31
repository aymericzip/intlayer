import type { Dictionary } from '@intlayer/types/dictionary';
import type { FlagDefinitions, FlagValues } from '@intlayer/types/flag';
import { fetchLive, startUnrefTimer } from './liveFetch';
import { getLiveDictionaryURL, getLiveSyncBaseURL } from './liveSyncURL';
import type {
  LiveState,
  LiveStateListener,
  LiveTransferRecord,
} from './liveTypes';

/** Delay before a failed dictionary request is tried again, then doubled. */
export const LIVE_FAILED_REQUEST_RETRY_DELAY_MS = 5000;

export const LIVE_FAILED_REQUEST_MAX_RETRY_DELAY_MS = 60_000;

/** Bundle revision seen at the last read of one key and locale. */
type DictionaryRead = { bundleRevision: string | undefined };

const getEntryId = (key: string, locale: string): string =>
  `${key}\u0000${locale}`;

/** Revision of each dictionary, from the last state. */
const liveRevisions = new Map<string, string>();
/** Live dictionaries, by key and locale. */
const liveEntries = new Map<string, Dictionary>();
/** Every live dictionary object, to tell it from a bundled one. */
const liveEntryObjects = new WeakSet<object>();
/** Live dictionaries sent by the server render, read while hydrating. */
const transferredEntries = new Map<string, Dictionary>();
/** Locales read for each key: the ones reloaded when the key changes. */
const dictionaryReads = new Map<string, Map<string, DictionaryRead>>();
const pendingRequests = new Map<string, Promise<void>>();
/** Failed requests waiting for their next attempt. */
const retryTimers = new Map<string, ReturnType<typeof setTimeout>>();
/** Failures in a row of each request still waited for. */
const failedRequestCounts = new Map<string, number>();
const dictionaryListeners = new Map<string, Set<() => void>>();
const dictionaryVersions = new Map<string, number>();
const stateListeners = new Set<LiveStateListener>();

let latestFlagValues: FlagValues | undefined;
let latestFlagDefinitions: FlagDefinitions | undefined;
let transferredFlagValues: FlagValues | undefined;
let latestStateTag: string | undefined;
/** Tag of the state the Server Components rendered with (`''`: none yet). */
let renderedStateTag: string | undefined;
/**
 * How reads resolve live dictionaries, for the current synchronous read:
 * - `live`: the latest content;
 * - `bundle`: the content of the build (a server render without transfer);
 * - `hydration`: what the server render sent, else the build.
 */
export type LiveReadMode = 'live' | 'bundle' | 'hydration';

let liveReadMode: LiveReadMode = 'live';

/**
 * Chooses the dictionary one server render reads for a key and locale, so
 * every read of the render agrees with what is sent to the browser.
 *
 * @param dictionary - The bundled dictionary.
 * @param locale - The resolved locale.
 * @param readLive - Reads the latest content.
 */
export type LiveDictionaryResolver = (
  dictionary: Dictionary,
  locale: string,
  readLive: () => Dictionary
) => Dictionary;

let liveDictionaryResolver: LiveDictionaryResolver | undefined;

/** Whether this object is a live dictionary (never a bundled one). */
export const isLiveDictionary = (dictionary: unknown): boolean =>
  typeof dictionary === 'object' &&
  dictionary !== null &&
  liveEntryObjects.has(dictionary);

/** Increases on each change of what a key renders. */
export const getLiveDictionaryVersion = (key: string): number =>
  dictionaryVersions.get(key) ?? 0;

const notifyDictionary = (key: string): void => {
  dictionaryVersions.set(key, getLiveDictionaryVersion(key) + 1);

  for (const listener of dictionaryListeners.get(key) ?? []) listener();
};

/**
 * Listens to the changes of one key.
 *
 * @returns The function removing the listener.
 */
export const addLiveDictionaryListener = (
  key: string,
  listener: () => void
): (() => void) => {
  let listeners = dictionaryListeners.get(key);

  if (!listeners) {
    listeners = new Set();
    dictionaryListeners.set(key, listeners);
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) dictionaryListeners.delete(key);
  };
};

/**
 * Listens to every state received.
 *
 * @returns The function removing the listener.
 */
export const subscribeLiveState = (
  listener: LiveStateListener
): (() => void) => {
  stateListeners.add(listener);

  return () => {
    stateListeners.delete(listener);
  };
};

/** Revision of a dictionary in the last state received, if any. */
export const getLiveRevision = (key: string): string | undefined =>
  liveRevisions.get(key);

/** Last flag values received, if any. */
export const getLiveFlagValues = (): FlagValues | undefined => latestFlagValues;

/** Rules and content of the flags set in the CMS, from the last state. */
export const getLiveFlagDefinitions = (): FlagDefinitions | undefined =>
  latestFlagDefinitions;

/** Flag values sent by the server render, if any. */
export const getTransferredFlagValues = (): FlagValues | undefined =>
  transferredFlagValues;

/** Tag of the last state received, if any. */
export const getLiveStateTag = (): string | undefined => latestStateTag;

/**
 * Records the tag of the state the Server Components rendered with, sent by
 * the server render (`''` when the server had received none yet).
 */
export const setRenderedLiveStateTag = (tag: string): void => {
  renderedStateTag = tag;
};

/**
 * Whether the server rendered the page with another state than the last one
 * received (a change since, or `intlayer live` not reached yet by the server),
 * then records the page as current: the caller refreshes the server render.
 * Works whether the state came before or after the caller listened.
 */
export const takeOutdatedServerRender = (): boolean => {
  const isOutdated =
    renderedStateTag !== undefined &&
    latestStateTag !== undefined &&
    renderedStateTag !== latestStateTag;

  if (latestStateTag !== undefined) renderedStateTag = latestStateTag;

  return isOutdated;
};

/** Live dictionary sent by the server render for this key and locale. */
export const getTransferredLiveDictionary = (
  key: string,
  locale: string
): Dictionary | undefined => transferredEntries.get(getEntryId(key, locale));

/** Keeps a live dictionary, read from now on for its key and locale. */
export const storeLiveDictionary = (
  dictionary: Dictionary,
  locale: string,
  revision: string
): Dictionary => {
  const entry: Dictionary = { ...dictionary, revision };

  liveEntryObjects.add(entry);
  liveEntries.set(getEntryId(dictionary.key, locale), entry);

  return entry;
};

/** Whether an answer of the live routes is the dictionary of this key. */
export const isDictionaryPayload = (
  payload: unknown,
  key: string
): payload is Dictionary =>
  typeof payload === 'object' &&
  payload !== null &&
  (payload as Dictionary).key === key &&
  typeof (payload as Dictionary).content !== 'undefined';

/**
 * Tries a failed request again after a delay, while its revision is still the
 * current one: nothing else would ask for it in a page left open.
 */
const scheduleRetry = (
  requestId: string,
  key: string,
  locale: string,
  revision: string
): void => {
  const failureCount = failedRequestCounts.get(requestId) ?? 0;

  failedRequestCounts.set(requestId, failureCount + 1);
  retryTimers.set(
    requestId,
    startUnrefTimer(
      () => {
        retryTimers.delete(requestId);

        if (liveRevisions.get(key) === revision) {
          requestLiveDictionary(key, locale, revision);
        } else {
          failedRequestCounts.delete(requestId);
        }
      },
      Math.min(
        LIVE_FAILED_REQUEST_RETRY_DELAY_MS * 2 ** failureCount,
        LIVE_FAILED_REQUEST_MAX_RETRY_DELAY_MS
      )
    )
  );
};

/**
 * Loads one locale of a dictionary at a revision, then notifies its key.
 * Concurrent calls share one request; a failure is retried after a delay. So
 * is an answer at another revision: behind a load balancer, the replica
 * answering may not have received the change yet.
 *
 * @returns Resolves once the attempt ended, whatever its result.
 */
export const requestLiveDictionary = (
  key: string,
  locale: string,
  revision: string
): Promise<void> => {
  const baseURL = getLiveSyncBaseURL();

  if (!baseURL) return Promise.resolve();

  const entryId = getEntryId(key, locale);
  const requestId = `${entryId}\u0000${revision}`;

  const pendingRequest = pendingRequests.get(requestId);

  if (pendingRequest) return pendingRequest;
  if (retryTimers.has(requestId)) return Promise.resolve();

  const request = fetchLive(
    getLiveDictionaryURL(baseURL, key, locale, revision)
  )
    .then((response) => (response?.ok ? response.json() : undefined))
    .then((payload: unknown) => {
      if (
        !isDictionaryPayload(payload, key) ||
        (payload.revision !== undefined && payload.revision !== revision)
      ) {
        scheduleRetry(requestId, key, locale, revision);
        return;
      }

      failedRequestCounts.delete(requestId);

      // A late answer never replaces the entry of the current revision
      const currentRevision = liveRevisions.get(key);
      if (
        liveEntries.get(entryId)?.revision === currentRevision &&
        revision !== currentRevision
      ) {
        return;
      }

      storeLiveDictionary(payload, locale, revision);
      notifyDictionary(key);
    })
    .catch(() => scheduleRetry(requestId, key, locale, revision))
    .finally(() => {
      pendingRequests.delete(requestId);
    });

  pendingRequests.set(requestId, request);

  return request;
};

/**
 * Loads a live dictionary ahead of its first read, unless it is already there.
 *
 * @returns Resolves once the attempt ended, whatever its result.
 */
export const prepareLiveDictionary = (
  key: string,
  locale: string,
  revision: string
): Promise<void> =>
  liveEntries.get(getEntryId(key, locale))?.revision === revision
    ? Promise.resolve()
    : requestLiveDictionary(key, locale, revision);

/**
 * The dictionary to interpret for this read: the live one when the key
 * changed since the build, else the bundled one. Loads the live one when
 * missing or outdated, serving the previous content meanwhile.
 *
 * @param dictionary - The bundled dictionary (or per-locale chunk).
 * @param locale - The resolved locale.
 */
export const readLiveDictionary = <T extends Dictionary>(
  dictionary: T,
  locale: string
): T | Dictionary => {
  const { key } = dictionary;
  let reads = dictionaryReads.get(key);

  if (!reads) {
    reads = new Map();
    dictionaryReads.set(key, reads);
  }

  if (reads.get(locale)?.bundleRevision !== dictionary.revision) {
    reads.set(locale, { bundleRevision: dictionary.revision });
  }

  const revision = liveRevisions.get(key);

  if (revision === undefined || revision === dictionary.revision) {
    return dictionary;
  }

  const entry = liveEntries.get(getEntryId(key, locale));

  if (entry?.revision !== revision) {
    requestLiveDictionary(key, locale, revision);
  }

  if (!entry) return dictionary;

  // `nest()` targets are attached to bundled dictionaries by the build
  // optimization: the live one reuses them
  if (!entry.nestedDictionaries && dictionary.nestedDictionaries) {
    entry.nestedDictionaries = dictionary.nestedDictionaries;
  }

  return entry;
};

const applyDictionaryRevisions = (nextRevisions: Record<string, string>) => {
  const changedKeys: string[] = [];

  for (const key of liveRevisions.keys()) {
    if (!Object.prototype.hasOwnProperty.call(nextRevisions, key)) {
      changedKeys.push(key);
    }
  }

  for (const [key, revision] of Object.entries(nextRevisions)) {
    if (liveRevisions.get(key) !== revision) changedKeys.push(key);
  }

  for (const key of changedKeys) {
    const revision = nextRevisions[key];
    let hasRenderChanged = false;

    if (revision === undefined) liveRevisions.delete(key);
    else liveRevisions.set(key, revision);

    for (const [locale, read] of dictionaryReads.get(key) ?? []) {
      const hasEntry = liveEntries.has(getEntryId(key, locale));

      if (revision === undefined || revision === read.bundleRevision) {
        // Back to the bundled content
        hasRenderChanged ||= hasEntry;
      } else if (
        liveEntries.get(getEntryId(key, locale))?.revision !== revision
      ) {
        requestLiveDictionary(key, locale, revision);
      } else {
        hasRenderChanged ||= hasEntry;
      }
    }

    if (hasRenderChanged) notifyDictionary(key);
  }
};

/**
 * Applies a state received from `intlayer live`: flags first, then the
 * dictionaries read so far whose revision changed are reloaded.
 *
 * @param state - The state.
 * @param tag - Its tag, when it comes from `/state` or `/events`.
 */
export const applyLiveState = (state: LiveState, tag?: string): void => {
  const previousTag = latestStateTag ?? renderedStateTag;

  if (tag !== undefined) latestStateTag = tag;
  if (state.flags) latestFlagValues = state.flags;
  // A full state (with flags) without definitions means the CMS has none:
  // `{}`, not `undefined`, so the CMS rules of the build stop applying
  if (state.flags || state.flagDefinitions) {
    const nextDefinitions = state.flagDefinitions ?? {};

    // Kept when unchanged: definitions are compared by identity downstream
    if (
      JSON.stringify(nextDefinitions) !== JSON.stringify(latestFlagDefinitions)
    ) {
      latestFlagDefinitions = nextDefinitions;
    }
  }
  if (state.dictionaries) applyDictionaryRevisions(state.dictionaries);

  const isChange =
    tag !== undefined && previousTag !== undefined && previousTag !== tag;

  for (const listener of stateListeners) listener(state, { tag, isChange });
};

/**
 * Applies what the server render sent, before hydration reads it.
 *
 * @param record - The transferred live dictionaries, flags and state tag.
 */
export const seedLiveTransfer = (record: LiveTransferRecord): void => {
  for (const dictionary of record.dictionaries ?? []) {
    if (!dictionary.revision || dictionary.locale === undefined) continue;

    const locale = String(dictionary.locale);
    const entry = storeLiveDictionary(dictionary, locale, dictionary.revision);

    transferredEntries.set(getEntryId(dictionary.key, locale), entry);

    if (!liveRevisions.has(dictionary.key)) {
      liveRevisions.set(dictionary.key, dictionary.revision);
    }
  }

  if (record.flags) {
    transferredFlagValues = record.flags;

    // Definitions are only known once a state is received: its flags are newer.
    // Until then, the CMS rules of the build keep applying.
    if (latestFlagDefinitions === undefined) {
      latestFlagValues = record.flags;

      for (const listener of stateListeners) {
        listener({ flags: record.flags }, { tag: undefined, isChange: false });
      }
    }
  }
};

/**
 * Runs a synchronous read in a mode (see {@link LiveReadMode}).
 *
 * @param mode - How the read resolves live dictionaries.
 * @param read - The read, such as `() => getDictionary(dictionary, locale)`.
 * @param resolveDictionary - Chooses the dictionaries of a server render
 * (`live` mode), which sends them with the HTML.
 *
 * @example
 * // A server render without transfer: the browser hydrates with the build
 * readWithLiveMode('bundle', () => getDictionary(dictionary, 'fr'));
 */
export const readWithLiveMode = <T>(
  mode: LiveReadMode,
  read: () => T,
  resolveDictionary?: LiveDictionaryResolver
): T => {
  const previousMode = liveReadMode;
  const previousResolver = liveDictionaryResolver;

  liveReadMode = mode;
  liveDictionaryResolver = resolveDictionary;

  try {
    return read();
  } finally {
    liveReadMode = previousMode;
    liveDictionaryResolver = previousResolver;
  }
};

/** Runs a read on the content of the build only. */
export const withoutLiveOverlay = <T>(read: () => T): T =>
  readWithLiveMode('bundle', read);

/** Mode of the current read. */
export const getLiveReadMode = (): LiveReadMode => liveReadMode;

/** Resolver of the server render the current read belongs to, if any. */
export const getLiveDictionaryResolver = ():
  | LiveDictionaryResolver
  | undefined => liveDictionaryResolver;

/** Clears every live value. For tests. */
export const resetLiveStore = (): void => {
  liveRevisions.clear();
  liveEntries.clear();
  transferredEntries.clear();
  dictionaryReads.clear();
  pendingRequests.clear();
  for (const retryTimer of retryTimers.values()) clearTimeout(retryTimer);
  retryTimers.clear();
  failedRequestCounts.clear();
  dictionaryListeners.clear();
  dictionaryVersions.clear();
  stateListeners.clear();
  latestFlagValues = undefined;
  latestFlagDefinitions = undefined;
  transferredFlagValues = undefined;
  latestStateTag = undefined;
  renderedStateTag = undefined;
  liveReadMode = 'live';
  liveDictionaryResolver = undefined;
};
