import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => ({
  liveContent: { enabled: true },
}));

import type { Dictionary } from '@intlayer/types/dictionary';
import {
  LIVE_STARTUP_DICTIONARY_TIMEOUT_MS,
  LIVE_STARTUP_GLOBAL,
  preferLiveDictionary,
} from './liveStartup';
import {
  applyLiveState,
  getLiveDictionaryVersion,
  isLiveDictionary,
  readLiveDictionary,
  resetLiveStore,
} from './liveStore';
import type { LiveStartup } from './liveTypes';

const chunk: Dictionary = {
  key: 'home',
  revision: 'build',
  content: { title: 'Bundled' },
};
const live: Dictionary = {
  key: 'home',
  revision: 'next',
  content: { title: 'Live' },
};
const liveURL = '/_intlayer/dictionaries/home/fr?revision=next';

const scope = globalThis as unknown as Record<string, unknown>;
const originalFetch = globalThis.fetch;
const originalWindow = scope.window;
const fetchMock = vi.fn();

const setStartup = (
  revision: string | undefined,
  responses: LiveStartup['responses'] = {}
) => {
  scope[LIVE_STARTUP_GLOBAL] = {
    state: Promise.resolve(
      revision ? { dictionaries: { home: revision } } : undefined
    ),
    responses,
  } satisfies LiveStartup;
};

const createLoaderMap = (dictionary: Dictionary = chunk) => {
  const loadChunk = vi.fn(async () => dictionary);
  const loaderMap: Record<string, () => Promise<Dictionary>> = {
    fr: loadChunk,
  };

  return { loadChunk, loaderMap };
};

describe('preferLiveDictionary', () => {
  beforeEach(() => {
    scope.window = globalThis;
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => Response.json(live));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    resetLiveStore();
    scope[LIVE_STARTUP_GLOBAL] = undefined;
    if (originalWindow === undefined) delete scope.window;
    else scope.window = originalWindow;
    globalThis.fetch = originalFetch;
  });

  it('loads the chunk alone in a server-rendered page, until a change', async () => {
    const { loaderMap } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');

    expect(await loaderMap.fr!()).toBe(chunk);

    applyLiveState({ dictionaries: { home: 'build' } });

    expect(await loaderMap.fr!()).toBe(chunk);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('has the live content ready once a navigation loaded the chunk', async () => {
    applyLiveState({ dictionaries: { home: 'next' } });
    const { loaderMap } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');

    // The chunk, for hydration
    expect(await loaderMap.fr!()).toBe(chunk);
    // A component mounted now renders the live content at once
    expect(getLiveDictionaryVersion('home')).toBeGreaterThan(0);
    expect(readLiveDictionary(chunk, 'fr').content).toEqual(live.content);

    await loaderMap.fr!();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('loads the chunk when unchanged, or when the state is unknown', async () => {
    for (const revision of ['build', undefined]) {
      setStartup(revision);
      const { loaderMap } = createLoaderMap();
      preferLiveDictionary(loaderMap, 'home', 'build');

      expect(await loaderMap.fr!()).toBe(chunk);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads a changed dictionary without its chunk', async () => {
    setStartup('next');
    const { loaderMap, loadChunk } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');

    const dictionary = await loaderMap.fr!();

    expect(dictionary).toEqual(live);
    // Read as a bundled dictionary, so the overlay replaces it later
    expect(isLiveDictionary(dictionary)).toBe(false);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(liveURL);
    expect(loadChunk).not.toHaveBeenCalled();
  });

  it('uses the request started by the inline script, once', async () => {
    setStartup('next', { [liveURL]: Promise.resolve(Response.json(live)) });
    const { loaderMap } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');

    expect(await loaderMap.fr!()).toEqual(live);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await loaderMap.fr!()).toEqual(live);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('prefers the last state received over the one of the page start', async () => {
    setStartup('next');
    applyLiveState({ dictionaries: { home: 'build' } });
    const { loaderMap } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');

    expect(await loaderMap.fr!()).toBe(chunk);
  });

  it('falls back to the chunk when the live request fails', async () => {
    setStartup('next');
    const { loaderMap } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');

    fetchMock.mockImplementationOnce(async () => {
      throw new Error('offline');
    });
    expect(await loaderMap.fr!()).toBe(chunk);

    fetchMock.mockImplementationOnce(
      async () => new Response('<html>', { status: 200 })
    );
    expect(await loaderMap.fr!()).toBe(chunk);
  });

  it('falls back to the chunk when the live answer is too slow', async () => {
    setStartup('next', { [liveURL]: new Promise(() => undefined) });
    const { loaderMap } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');
    const startTime = Date.now();

    expect(await loaderMap.fr!()).toBe(chunk);
    expect(Date.now() - startTime).toBeLessThan(
      LIVE_STARTUP_DICTIONARY_TIMEOUT_MS + 500
    );
  });

  it('loads the chunk in a prerendered page', async () => {
    setStartup('next');
    (scope[LIVE_STARTUP_GLOBAL] as LiveStartup).isPrerendered = true;
    const { loaderMap } = createLoaderMap();
    preferLiveDictionary(loaderMap, 'home', 'build');

    expect(await loaderMap.fr!()).toBe(chunk);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('attaches the nest targets of the chunk', async () => {
    setStartup('next');
    const nested = { key: 'home', content: { $nest: 'footer' } };
    fetchMock.mockImplementation(async () =>
      Response.json({ ...nested, revision: 'next' })
    );
    const nestedDictionaries = { footer: { key: 'footer', content: {} } };
    const { loaderMap } = createLoaderMap({
      ...chunk,
      nestedDictionaries,
    } as Dictionary);
    preferLiveDictionary(loaderMap, 'home', 'build');

    expect(await loaderMap.fr!()).toMatchObject({
      revision: 'next',
      nestedDictionaries,
    });
  });
});
