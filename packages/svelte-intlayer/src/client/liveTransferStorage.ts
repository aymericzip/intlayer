import type { LiveTransferCollector } from '@intlayer/core/live';

/** The part of `AsyncLocalStorage` the hooks read. */
export type LiveTransferStorage = {
  getStore: () => LiveTransferCollector | undefined;
};

const LIVE_TRANSFER_STORAGE_KEY = Symbol.for('intlayer.liveTransferStorage');

type StorageScope = typeof globalThis & {
  [LIVE_TRANSFER_STORAGE_KEY]?: LiveTransferStorage;
};

/**
 * Shares the storage of `svelte-intlayer/kit` with the hooks, which browsers
 * load too: they must not import `node:async_hooks`.
 */
export const setLiveTransferStorage = (storage: LiveTransferStorage): void => {
  (globalThis as StorageScope)[LIVE_TRANSFER_STORAGE_KEY] = storage;
};

/**
 * Collector of the live content (`intlayer live`) of the current server
 * render, when `handleLiveContent` sends it.
 */
export const getLiveTransferCollector = ():
  | LiveTransferCollector
  | undefined =>
  process.env.INTLAYER_LIVE_SYNC === 'false'
    ? undefined
    : (globalThis as StorageScope)[LIVE_TRANSFER_STORAGE_KEY]?.getStore();
