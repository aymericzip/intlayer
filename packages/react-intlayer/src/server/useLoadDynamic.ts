import react from 'react';

export const useLoadDynamic = <T>(_key: string, promise: Promise<T>): T => {
  /** @ts-ignore remove error Property 'cache' does not exist on type 'typeof React'. */
  const cachedPromise = react.cache(async () => await promise)();

  /** @ts-ignore remove error Property 'use' does not exist on type 'typeof React'. */
  const dictionary = react.use(cachedPromise);

  return dictionary;
};

/**
 * Loads started during the current server request, by chunk cache key.
 * `react.cache` scopes the map to the request (React Server Components);
 * elsewhere, it is a fresh map on each call, so nothing is shared.
 */
const getRequestChunkLoads: () => Map<string, Promise<unknown>> =
  /** @ts-ignore remove error Property 'cache' does not exist on type 'typeof React'. */
  react.cache?.(() => new Map<string, Promise<unknown>>()) ??
  (() => new Map<string, Promise<unknown>>());

/**
 * Starts `key` from `loader` once per request and returns its load: a render
 * suspended on a pending chunk runs again without a second request.
 */
export const startDynamic = <T>(
  key: string,
  loader: () => Promise<T>
): Promise<T> => {
  const requestChunkLoads = getRequestChunkLoads();
  const startedLoad = requestChunkLoads.get(key) as Promise<T> | undefined;

  if (startedLoad) return startedLoad;

  const load = loader();
  requestChunkLoads.set(key, load);

  return load;
};
