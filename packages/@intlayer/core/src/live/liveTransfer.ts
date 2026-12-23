import type { Dictionary } from '@intlayer/types/dictionary';
import type { FlagValues } from '@intlayer/types/flag';
import { onServerLiveRead } from './liveConnection';
import {
  getLiveStateTag,
  isLiveDictionary,
  type LiveDictionaryResolver,
  seedLiveTransfer,
} from './liveStore';
import { getLiveSyncBaseURL } from './liveSyncURL';
import type { LiveTransferRecord } from './liveTypes';

/** Global the transfer scripts push their records to. */
export const LIVE_TRANSFER_GLOBAL = '__INTLAYER_LIVE__';

type TransferScope = typeof globalThis & {
  [LIVE_TRANSFER_GLOBAL]?: LiveTransferRecord[];
};

/** `id` of the data block holding the record of a server render. */
export const LIVE_TRANSFER_ELEMENT_ID = '__intlayer_live__';

/** Applies the data blocks of the page, once each. */
const readTransferElements = (): void => {
  if (typeof document === 'undefined') return;

  // A page can hold several providers, each with its own data block
  for (
    let element = document.getElementById(LIVE_TRANSFER_ELEMENT_ID);
    element;
    element = document.getElementById(LIVE_TRANSFER_ELEMENT_ID)
  ) {
    element.removeAttribute('id');

    try {
      if (element.textContent) {
        seedLiveTransfer(JSON.parse(element.textContent) as LiveTransferRecord);
      }
    } catch {
      // Malformed record: hydrate with the content of the build
    }
  }
};

/**
 * Applies the records sent by the server render. Cheap when there is none:
 * called before each browser read.
 */
export const readPendingLiveTransfer = (): void => {
  readTransferElements();

  const pendingRecords = (globalThis as TransferScope)[LIVE_TRANSFER_GLOBAL];

  if (!pendingRecords || pendingRecords.length === 0) return;

  for (const record of pendingRecords.splice(0)) seedLiveTransfer(record);
};

const UNSAFE_SCRIPT_CHARACTERS = /[<\u2028\u2029]/g;

/** JSON of a record, safe inside `<script>`. */
export const serializeLiveTransfer = (record: LiveTransferRecord): string =>
  JSON.stringify(record).replace(
    UNSAFE_SCRIPT_CHARACTERS,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`
  );

/**
 * Inline script pushing a record, safe inside `<script>`.
 *
 * @example
 * getLiveTransferScript({ tag: 'k2x9' });
 * // '(self.__INTLAYER_LIVE__=self.__INTLAYER_LIVE__||[]).push({"tag":"k2x9"})'
 */
export const getLiveTransferScript = (record: LiveTransferRecord): string =>
  `(self.${LIVE_TRANSFER_GLOBAL}=self.${LIVE_TRANSFER_GLOBAL}||[]).push(${serializeLiveTransfer(record)})`;

/**
 * HTML of the data block sending a record. Never executed: a content security
 * policy does not block it.
 *
 * @param record - What the render read, if anything.
 */
export const getLiveTransferElement = (
  record: LiveTransferRecord | undefined
): string =>
  record
    ? `<script type="application/json" id="${LIVE_TRANSFER_ELEMENT_ID}">${serializeLiveTransfer(record)}</script>`
    : '';

export type LiveTransferCollector = {
  /**
   * Chooses the dictionary of a read (`readForRender`): the first answer for
   * a key and locale holds for the whole render, and is sent when live.
   */
  resolveDictionary: LiveDictionaryResolver;
  /**
   * Flag values the render reads: those of its first read, sent with the
   * HTML. `undefined` when it is too late to send them: render the build.
   */
  resolveFlags: (values: FlagValues) => FlagValues | undefined;
  /** Script for what was read since the last call, if anything. */
  flushScript: () => string | undefined;
  /**
   * Ends the collection, for a framework sending one record: what the render
   * reads later and did not send comes from the build.
   *
   * @returns Everything the render read, if anything.
   */
  close: () => LiveTransferRecord | undefined;
};

/**
 * Collects what one server render read from live sync, to send it with the
 * HTML: the browser hydrates with what the server rendered, even when a newer
 * state arrived since. Create one per request.
 */
export const createLiveTransferCollector = (): LiveTransferCollector => {
  /** Dictionary chosen for each key and locale read. */
  const resolvedDictionaries = new Map<string, Dictionary>();
  const liveDictionaries: Dictionary[] = [];
  let flushedDictionaryCount = 0;
  let renderedFlagValues: FlagValues | undefined;
  let hasSentFlags = false;
  let isClosed = false;

  const createRecord = (
    dictionaries: Dictionary[],
    flags: FlagValues | undefined
  ): LiveTransferRecord | undefined => {
    // Live sync off at runtime: the browser has nothing to compare
    if (!getLiveSyncBaseURL() || (dictionaries.length === 0 && !flags)) {
      return undefined;
    }

    return {
      ...(dictionaries.length > 0 && { dictionaries }),
      ...(flags && { flags }),
    };
  };

  return {
    resolveDictionary: (dictionary, locale, readLive) => {
      const entryId = `${dictionary.key}\u0000${locale}`;
      const resolvedDictionary = resolvedDictionaries.get(entryId);

      if (resolvedDictionary) {
        return isLiveDictionary(resolvedDictionary)
          ? resolvedDictionary
          : dictionary;
      }
      if (isClosed) return dictionary;

      const readDictionary = readLive();

      resolvedDictionaries.set(entryId, readDictionary);

      if (isLiveDictionary(readDictionary)) {
        // `nest()` targets come from the browser bundle
        const { nestedDictionaries: _nestedDictionaries, ...transferred } =
          readDictionary;
        // The browser looks it up by the locale of the read
        liveDictionaries.push({
          ...transferred,
          locale: locale as Dictionary['locale'],
        });
      }

      return readDictionary;
    },

    resolveFlags: (values) => {
      if (!isClosed) renderedFlagValues ??= values;

      return renderedFlagValues;
    },

    flushScript: () => {
      const record = createRecord(
        liveDictionaries.slice(flushedDictionaryCount),
        hasSentFlags ? undefined : renderedFlagValues
      );

      if (!record) return undefined;

      flushedDictionaryCount = liveDictionaries.length;
      hasSentFlags ||= record.flags !== undefined;

      return getLiveTransferScript(record);
    },

    close: () => {
      isClosed = true;

      return createRecord(liveDictionaries, renderedFlagValues);
    },
  };
};

/**
 * Server Components: tag of the live state this render reads (`''` before the
 * first one), sent to the browser to refresh an outdated render. Keeps the
 * server connected to `intlayer live`.
 *
 * @returns The tag, or `undefined` when the server cannot reach live sync.
 */
export const getServerRenderLiveStateTag = (): string | undefined => {
  if (!getLiveSyncBaseURL()) return undefined;

  onServerLiveRead();

  return getLiveStateTag() ?? '';
};
