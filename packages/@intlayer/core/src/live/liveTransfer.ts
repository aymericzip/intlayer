import type { Dictionary } from '@intlayer/types/dictionary';
import type { FlagValues } from '@intlayer/types/flag';
import { onServerLiveRead } from './liveConnection';
import {
  getLiveStateTag,
  isLiveDictionary,
  seedLiveTransfer,
} from './liveStore';
import { getLiveSyncBaseURL } from './liveSyncURL';
import type { LiveTransferRecord } from './liveTypes';

/** Global the transfer scripts push their records to. */
export const LIVE_TRANSFER_GLOBAL = '__INTLAYER_LIVE__';

type TransferScope = typeof globalThis & {
  [LIVE_TRANSFER_GLOBAL]?: LiveTransferRecord[];
};

/**
 * Applies the records pushed by the server render scripts. Cheap when there
 * is none: called before each browser read.
 */
export const readPendingLiveTransfer = (): void => {
  const pendingRecords = (globalThis as TransferScope)[LIVE_TRANSFER_GLOBAL];

  if (!pendingRecords || pendingRecords.length === 0) return;

  for (const record of pendingRecords.splice(0)) seedLiveTransfer(record);
};

const UNSAFE_SCRIPT_CHARACTERS = /[<\u2028\u2029]/g;

/**
 * Inline script pushing a record, safe inside `<script>`.
 *
 * @example
 * getLiveTransferScript({ tag: 'k2x9' });
 * // '(self.__INTLAYER_LIVE__=self.__INTLAYER_LIVE__||[]).push({"tag":"k2x9"})'
 */
export const getLiveTransferScript = (record: LiveTransferRecord): string => {
  const serialized = JSON.stringify(record).replace(
    UNSAFE_SCRIPT_CHARACTERS,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`
  );

  return `(self.${LIVE_TRANSFER_GLOBAL}=self.${LIVE_TRANSFER_GLOBAL}||[]).push(${serialized})`;
};

export type LiveTransferCollector = {
  /** Records a dictionary read by the render when it is a live one. */
  record: <T>(dictionary: T) => T;
  /** Records the flag values the render read: the first ones are sent. */
  recordFlags: (values: FlagValues) => void;
  /** Script for what was recorded since the last call, if anything. */
  flushScript: () => string | undefined;
};

/**
 * Collects what one server render read from live sync, to send it with the
 * HTML (`useServerInsertedHTML` in Next.js): the browser hydrates with what
 * the server rendered, even when a newer state arrived since.
 */
export const createLiveTransferCollector = (): LiveTransferCollector => {
  const recordedDictionaries = new WeakSet<object>();
  let pendingDictionaries: Dictionary[] = [];
  let renderedFlagValues: FlagValues | undefined;
  let hasSentFlags = false;

  return {
    record: (dictionary) => {
      if (
        isLiveDictionary(dictionary) &&
        !recordedDictionaries.has(dictionary as object)
      ) {
        recordedDictionaries.add(dictionary as object);

        // `nest()` targets come from the browser bundle
        const { nestedDictionaries: _nestedDictionaries, ...transferred } =
          dictionary as Dictionary;
        pendingDictionaries.push(transferred);
      }

      return dictionary;
    },

    recordFlags: (values) => {
      renderedFlagValues ??= values;
    },

    flushScript: () => {
      // Live sync off at runtime: the browser has nothing to compare
      if (!getLiveSyncBaseURL()) return undefined;

      const record: LiveTransferRecord = {};

      if (pendingDictionaries.length > 0) {
        record.dictionaries = pendingDictionaries;
      }
      if (renderedFlagValues && !hasSentFlags) {
        record.flags = renderedFlagValues;
        hasSentFlags = true;
      }

      if (!record.dictionaries && !record.flags) return undefined;

      pendingDictionaries = [];

      return getLiveTransferScript(record);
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
