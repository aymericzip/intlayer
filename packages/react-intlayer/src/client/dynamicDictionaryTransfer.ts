import { createLiveTransferCollector } from '@intlayer/core/live';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FlagValues } from '@intlayer/types/flag';

/**
 * Global the transfer scripts push into: one `cacheKey → chunk` record per
 * script, drained on the first read that misses the chunk cache.
 */
export const TRANSFERRED_DICTIONARIES_GLOBAL = '__INTLAYER_DICTIONARIES__';

/** Chunks transferred by one script, by chunk cache key. */
export type TransferredDictionaries = Record<string, Dictionary>;

type TransferScope = typeof globalThis & {
  [TRANSFERRED_DICTIONARIES_GLOBAL]?: TransferredDictionaries[];
};

/** Every chunk the transfer scripts delivered so far, by chunk cache key. */
const transferredDictionaries = new Map<string, Dictionary>();

/**
 * The chunk a transfer script delivered for `cacheKey`, if any. A later script
 * replaces an earlier chunk, so an updated transfer (development edits) wins.
 */
export const readTransferredDictionary = (
  cacheKey: string
): Dictionary | undefined => {
  const pendingRecords = (globalThis as TransferScope)[
    TRANSFERRED_DICTIONARIES_GLOBAL
  ];

  for (const record of pendingRecords?.splice(0) ?? []) {
    for (const [recordKey, dictionary] of Object.entries(record)) {
      transferredDictionaries.set(recordKey, dictionary);
    }
  }

  return transferredDictionaries.get(cacheKey);
};

/** Characters that must not appear raw inside an inline `<script>`. */
const UNSAFE_SCRIPT_CHARACTERS = /[<\u2028\u2029]/g;

/**
 * Serializes chunks as an inline script source pushing them into
 * {@link TRANSFERRED_DICTIONARIES_GLOBAL}. `<` is escaped so content can
 * never close the script element.
 */
export const getTransferScript = (dictionaries: TransferredDictionaries) => {
  const serialized = JSON.stringify(dictionaries).replace(
    UNSAFE_SCRIPT_CHARACTERS,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`
  );

  return `(self.${TRANSFERRED_DICTIONARIES_GLOBAL}=self.${TRANSFERRED_DICTIONARIES_GLOBAL}||[]).push(${serialized})`;
};

/**
 * Records, during a server render, the dynamic chunks client components read,
 * so the framework can stream them with the HTML: the browser then reads them
 * synchronously instead of loading them again.
 */
export type DynamicDictionaryCollector = {
  /**
   * Records a chunk read during the render, then returns it. Each key is kept
   * once; an unavailable (`undefined`) chunk is ignored.
   */
  record: <T extends Dictionary | undefined>(
    cacheKey: string,
    dictionary: T
  ) => T;
  /**
   * Records a live dictionary (`intlayer live`) read during the render.
   * Absent when live sync is off.
   */
  recordLiveDictionary?: (dictionary: Dictionary) => void;
  /**
   * Records the feature flag values the render read, sent so the browser
   * hydrates with them. Absent when live sync is off.
   */
  recordLiveFlags?: (values: FlagValues) => void;
  /**
   * Inline script source for the chunks recorded since the previous call, or
   * `undefined` when there are none — called before each HTML flush.
   */
  flushScript: () => string | undefined;
};

/** Creates the collector of one server render (one request). */
export const createDynamicDictionaryCollector =
  (): DynamicDictionaryCollector => {
    const recordedKeys = new Set<string>();
    let pendingDictionaries: TransferredDictionaries = {};

    // Dropped from the bundle when live sync is off (build-time flag)
    const liveTransferCollector =
      process.env.INTLAYER_LIVE_SYNC !== 'false'
        ? createLiveTransferCollector()
        : undefined;

    const flushDictionaryScript = (): string | undefined => {
      if (Object.keys(pendingDictionaries).length === 0) return undefined;

      const script = getTransferScript(pendingDictionaries);
      pendingDictionaries = {};

      return script;
    };

    return {
      record: (cacheKey, dictionary) => {
        if (dictionary && !recordedKeys.has(cacheKey)) {
          recordedKeys.add(cacheKey);
          pendingDictionaries[cacheKey] = dictionary;
        }

        return dictionary;
      },
      recordLiveDictionary: liveTransferCollector?.record,
      recordLiveFlags: liveTransferCollector?.recordFlags,
      flushScript: () => {
        const scripts = [
          flushDictionaryScript(),
          liveTransferCollector?.flushScript(),
        ].filter(Boolean);

        return scripts.length > 0 ? scripts.join(';') : undefined;
      },
    };
  };
