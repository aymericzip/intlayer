import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

const mockLiveSync = vi.hoisted(() => ({
  enabled: true,
  url: 'http://localhost:4000',
}));

vi.mock('@intlayer/config/built', () => ({ liveContent: mockLiveSync }));

import { resetLiveConnection } from './liveConnection';
import {
  applyLiveState,
  getTransferredFlagValues,
  getTransferredLiveDictionary,
  readLiveDictionary,
  resetLiveStore,
} from './liveStore';
import {
  createLiveTransferCollector,
  getLiveTransferScript,
  getServerRenderLiveStateTag,
  LIVE_TRANSFER_GLOBAL,
  readPendingLiveTransfer,
} from './liveTransfer';

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const runScript = (script: string) => {
  // The script pushes to `self`, as in a browser
  new Function('self', script)(globalThis);
};

beforeEach(() => resetLiveStore());

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(globalThis, LIVE_TRANSFER_GLOBAL);
});

describe('getLiveTransferScript', () => {
  it('escapes what could close the script', () => {
    const script = getLiveTransferScript({
      flags: { banner: '</script><script>alert(1)</script>' },
    });

    expect(script).not.toContain('</script>');
  });
});

describe('createLiveTransferCollector', () => {
  it('sends the live dictionaries and flags read by the render', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          key: 'home',
          locale: 'fr',
          content: { title: 'Live' },
        }),
      }))
    );
    const bundledHome = {
      key: 'home',
      revision: 'build',
      content: { title: 'Bundled' },
      nestedDictionaries: { footer: {} },
    };
    readLiveDictionary(bundledHome, 'fr');
    applyLiveState(
      { flags: { beta: true }, dictionaries: { home: 'cms-1' } },
      'tag-1'
    );
    await flushPromises();

    const collector = createLiveTransferCollector();
    const liveHome = readLiveDictionary(bundledHome, 'fr');

    expect(collector.record(bundledHome)).toBe(bundledHome);
    expect(collector.record(liveHome)).toBe(liveHome);
    collector.record(liveHome);
    collector.recordFlags({ beta: true });

    const script = collector.flushScript();

    expect(collector.flushScript()).toBeUndefined();

    // In the browser: nothing applied before the first read
    resetLiveStore();
    runScript(script ?? '');
    readPendingLiveTransfer();

    expect(getTransferredFlagValues()).toEqual({ beta: true });
    expect(getTransferredLiveDictionary('home', 'fr')).toEqual({
      key: 'home',
      locale: 'fr',
      revision: 'cms-1',
      content: { title: 'Live' },
    });
  });

  it('sends the flags the render read, not the newer ones', () => {
    const collector = createLiveTransferCollector();

    expect(collector.flushScript()).toBeUndefined(); // nothing read

    collector.recordFlags({ beta: false });
    collector.recordFlags({ beta: true }); // a state arrived mid-render

    expect(collector.flushScript()).toContain('{"beta":false}');
    expect(collector.flushScript()).toBeUndefined();
  });

  it('sends nothing when live sync is off', () => {
    mockLiveSync.enabled = false;

    try {
      expect(createLiveTransferCollector().flushScript()).toBeUndefined();
    } finally {
      mockLiveSync.enabled = true;
    }
  });
});

describe('getServerRenderLiveStateTag', () => {
  afterEach(() => resetLiveConnection());

  it('sends an empty tag until the server receives a state', () => {
    // The first read starts loading the state
    const fetchMock = vi.fn(async () => ({
      ok: false,
      status: 503,
      headers: new Headers(),
    }));
    vi.stubGlobal('fetch', fetchMock);

    expect(getServerRenderLiveStateTag()).toBe('');
    expect(fetchMock).toHaveBeenCalled();

    applyLiveState({ dictionaries: {} }, 'tag-1');

    expect(getServerRenderLiveStateTag()).toBe('tag-1');
  });

  it('sends nothing when live sync is off', () => {
    mockLiveSync.enabled = false;

    try {
      expect(getServerRenderLiveStateTag()).toBeUndefined();
    } finally {
      mockLiveSync.enabled = true;
    }
  });
});
