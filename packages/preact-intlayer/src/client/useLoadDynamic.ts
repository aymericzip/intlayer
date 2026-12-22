import { createChunkSuspenseCache } from '@intlayer/core/dictionaryManipulator';

/** Chunk cache read by every dynamic dictionary of the page. */
const chunkCache = createChunkSuspenseCache();

/**
 * Reads a chunk the Suspense way: throws while `promise` is pending, then
 * returns its value. Only the first `promise` given for a `key` is used.
 */
export const useLoadDynamic = <T>(key: string, promise: Promise<T>): T =>
  chunkCache.read(key, promise);

/**
 * Starts `key` from `loader` unless the cache holds it, and returns its load:
 * a render suspended on a pending chunk runs again without a second request.
 */
export const startDynamic = <T>(
  key: string,
  loader: () => Promise<T>
): Promise<T> => chunkCache.start(key, loader);

/**
 * The resolved value of `key`, without loading nor suspending — `undefined`
 * while the entry is absent or pending.
 */
export const peekDynamic = <T>(key: string): T | undefined =>
  chunkCache.peek<T>(key);

/**
 * Fills the cache ahead of render, with one request per `key`. The returned
 * promise settles, never rejects, once a read of `key` no longer suspends.
 */
export const preloadDynamic = <T>(
  key: string,
  loader: () => Promise<T>
): Promise<void> => chunkCache.preload(key, loader);
