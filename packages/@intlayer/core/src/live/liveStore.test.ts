import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const liveSyncConfiguration = vi.hoisted(() => ({
  current: { enabled: true, url: 'http://localhost:4000' } as {
    enabled?: boolean;
    url?: string;
  },
}));

vi.mock('@intlayer/config/built', () => ({
  get liveContent() {
    return liveSyncConfiguration.current;
  },
}));

import {
  addLiveDictionaryListener,
  applyLiveState,
  getLiveDictionaryVersion,
  getLiveFlagDefinitions,
  getLiveFlagValues,
  getTransferredFlagValues,
  getTransferredLiveDictionary,
  isLiveDictionary,
  LIVE_FAILED_REQUEST_RETRY_DELAY_MS,
  readLiveDictionary,
  resetLiveStore,
  seedLiveTransfer,
  setRenderedLiveStateTag,
  subscribeLiveState,
  takeOutdatedServerRender,
} from './liveStore';

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const bundledHome = {
  key: 'home',
  revision: 'build',
  content: { title: 'Bundled' },
};

const mockLiveServer = (title: string) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => ({
      ok: true,
      json: async () => ({
        key: 'home',
        locale: 'fr',
        content: {
          title: `${title} (${new URL(url).searchParams.get('revision')})`,
        },
      }),
    }))
  );

describe('readLiveDictionary', () => {
  beforeEach(() => resetLiveStore());
  afterEach(() => vi.unstubAllGlobals());

  it('serves the bundle while the revision is unknown or unchanged', () => {
    mockLiveServer('Live');

    expect(readLiveDictionary(bundledHome, 'fr')).toBe(bundledHome);

    applyLiveState({ dictionaries: { home: 'build' } }, 'tag-1');

    expect(readLiveDictionary(bundledHome, 'fr')).toBe(bundledHome);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('loads a changed dictionary once, then notifies its key', async () => {
    mockLiveServer('Live');
    const listener = vi.fn();
    addLiveDictionaryListener('home', listener);

    readLiveDictionary(bundledHome, 'fr');
    applyLiveState({ dictionaries: { home: 'cms-1' } }, 'tag-1');

    // Already requested by the state: a read does not request it twice
    expect(readLiveDictionary(bundledHome, 'fr')).toBe(bundledHome);
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      'http://localhost:4000/_intlayer/dictionaries/home/fr?revision=cms-1',
      expect.objectContaining({ cache: 'no-store' })
    );

    await flushPromises();

    const liveHome = readLiveDictionary(bundledHome, 'fr');

    expect(liveHome).toMatchObject({
      key: 'home',
      revision: 'cms-1',
      content: { title: 'Live (cms-1)' },
    });
    expect(isLiveDictionary(liveHome)).toBe(true);
    expect(isLiveDictionary(bundledHome)).toBe(false);
    expect(listener).toHaveBeenCalledOnce();
    expect(getLiveDictionaryVersion('home')).toBe(1);
  });

  it('serves the previous live content while the next one loads', async () => {
    mockLiveServer('Live');
    readLiveDictionary(bundledHome, 'fr');
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();

    applyLiveState({ dictionaries: { home: 'cms-2' } });

    expect(readLiveDictionary(bundledHome, 'fr')).toMatchObject({
      revision: 'cms-1',
    });

    await flushPromises();

    expect(readLiveDictionary(bundledHome, 'fr')).toMatchObject({
      revision: 'cms-2',
    });
  });

  it('goes back to the bundle when the revision does', async () => {
    mockLiveServer('Live');
    const listener = vi.fn();
    addLiveDictionaryListener('home', listener);
    readLiveDictionary(bundledHome, 'fr');
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();
    listener.mockClear();

    applyLiveState({ dictionaries: { home: 'build' } });

    expect(listener).toHaveBeenCalledOnce();
    expect(readLiveDictionary(bundledHome, 'fr')).toBe(bundledHome);

    applyLiveState({ dictionaries: {} });

    expect(readLiveDictionary(bundledHome, 'fr')).toBe(bundledHome);
  });

  it('reuses the nest targets of the bundled dictionary', async () => {
    mockLiveServer('Live');
    const nestedDictionaries = { footer: { key: 'footer', content: {} } };
    const bundledWithNest = { ...bundledHome, nestedDictionaries };

    readLiveDictionary(bundledWithNest, 'fr');
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();

    expect(readLiveDictionary(bundledWithNest, 'fr')).toMatchObject({
      nestedDictionaries,
    });
  });

  it('retries a failed request only after a delay', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, json: async () => undefined }))
    );

    readLiveDictionary(bundledHome, 'fr');
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();
    readLiveDictionary(bundledHome, 'fr');

    expect(fetch).toHaveBeenCalledOnce();
  });
});

describe('a replica that has not received the change yet', () => {
  beforeEach(() => resetLiveStore());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('keeps the previous content, then loads the change on its own', async () => {
    vi.useFakeTimers();
    let replicaRevision = 'build';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          key: 'home',
          locale: 'fr',
          revision: replicaRevision,
          content: { title: replicaRevision },
        }),
      }))
    );
    const listener = vi.fn();
    addLiveDictionaryListener('home', listener);
    readLiveDictionary(bundledHome, 'fr');
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await vi.advanceTimersByTimeAsync(0);

    expect(readLiveDictionary(bundledHome, 'fr')).toBe(bundledHome);
    expect(listener).not.toHaveBeenCalled();

    // Nothing reads the key again: the page stays open
    replicaRevision = 'cms-1';
    await vi.advanceTimersByTimeAsync(LIVE_FAILED_REQUEST_RETRY_DELAY_MS);

    expect(listener).toHaveBeenCalledOnce();
    expect(readLiveDictionary(bundledHome, 'fr')).toMatchObject({
      revision: 'cms-1',
      content: { title: 'cms-1' },
    });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('stops asking for a revision that is no longer the current one', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, json: async () => undefined }))
    );
    readLiveDictionary(bundledHome, 'fr');
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await vi.advanceTimersByTimeAsync(0);
    applyLiveState({ dictionaries: { home: 'build' } });
    await vi.advanceTimersByTimeAsync(600_000);

    expect(fetch).toHaveBeenCalledOnce();
  });
});

describe('applyLiveState', () => {
  beforeEach(() => resetLiveStore());

  it('reports a change only against a known previous tag', () => {
    const listener = vi.fn();
    subscribeLiveState(listener);

    applyLiveState({ flags: { beta: true } }, 'tag-1');
    applyLiveState({ flags: { beta: true } }, 'tag-1');
    applyLiveState({ flags: { beta: false } }, 'tag-2');

    expect(listener.mock.calls.map(([, change]) => change)).toEqual([
      { tag: 'tag-1', isChange: false },
      { tag: 'tag-1', isChange: false },
      { tag: 'tag-2', isChange: true },
    ]);
  });

  it('compares the first state with the one the server rendered', () => {
    const listener = vi.fn();
    subscribeLiveState(listener);

    setRenderedLiveStateTag('');
    applyLiveState({ dictionaries: {} }, 'tag-1');

    expect(listener).toHaveBeenLastCalledWith(
      { dictionaries: {} },
      { tag: 'tag-1', isChange: true }
    );
  });
});

describe('takeOutdatedServerRender', () => {
  beforeEach(() => resetLiveStore());

  it('reports a server render older than the last state once', () => {
    setRenderedLiveStateTag('');

    expect(takeOutdatedServerRender()).toBe(false); // nothing received yet

    applyLiveState({ dictionaries: {} }, 'tag-1');

    expect(takeOutdatedServerRender()).toBe(true);
    expect(takeOutdatedServerRender()).toBe(false);

    applyLiveState({ dictionaries: {} }, 'tag-2');

    expect(takeOutdatedServerRender()).toBe(true);
  });

  it('never reports a page rendered without live sync', () => {
    applyLiveState({ dictionaries: {} }, 'tag-1');

    expect(takeOutdatedServerRender()).toBe(false);
  });
});

describe('seedLiveTransfer', () => {
  beforeEach(() => resetLiveStore());
  afterEach(() => vi.unstubAllGlobals());

  it('serves the transferred dictionaries without a request', () => {
    vi.stubGlobal('fetch', vi.fn());

    seedLiveTransfer({
      dictionaries: [
        {
          key: 'home',
          locale: 'fr',
          revision: 'cms-1',
          content: { title: 'Live' },
        },
      ],
    });

    expect(getTransferredLiveDictionary('home', 'fr')).toMatchObject({
      content: { title: 'Live' },
    });
    expect(readLiveDictionary(bundledHome, 'fr')).toMatchObject({
      content: { title: 'Live' },
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps the CMS rules of the build until a state is received', () => {
    seedLiveTransfer({ flags: { beta: true } });

    expect(getLiveFlagValues()).toEqual({ beta: true });
    expect(getLiveFlagDefinitions()).toBeUndefined();
  });

  it('never replaces a received state with a transfer streamed later', () => {
    const flagDefinitions = {
      beta: { rules: [{ kind: 'target' as const, when: {}, value: true }] },
    };
    applyLiveState({ flags: { beta: false }, flagDefinitions }, 'k2x9');

    seedLiveTransfer({ flags: { beta: true } });

    expect(getTransferredFlagValues()).toEqual({ beta: true });
    expect(getLiveFlagValues()).toEqual({ beta: false });
    expect(getLiveFlagDefinitions()).toEqual(flagDefinitions);
  });
});
