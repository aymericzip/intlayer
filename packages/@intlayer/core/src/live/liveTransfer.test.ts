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
  seedLiveTransfer,
} from './liveStore';
import {
  createLiveTransferCollector,
  getLiveTransferElement,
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

    expect(collector.resolveDictionary(bundledHome, 'fr', () => liveHome)).toBe(
      liveHome
    );
    collector.resolveDictionary(bundledHome, 'fr', () => liveHome);
    collector.resolveFlags({ beta: true });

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

    collector.resolveFlags({ beta: false });

    // A state arrived mid-render: the render keeps its first values
    expect(collector.resolveFlags({ beta: true })).toEqual({ beta: false });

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

describe('a render sending one record', () => {
  const bundledHome = { key: 'home', revision: 'build', content: 'Bundled' };

  /** A live dictionary, as the store keeps it. */
  const createLiveHome = (locale: string) => {
    seedLiveTransfer({
      dictionaries: [
        {
          key: 'home',
          locale: locale as 'fr',
          revision: 'cms-1',
          content: '</script>Live',
        },
      ],
    });

    return getTransferredLiveDictionary('home', locale)!;
  };

  it('keeps the first content read for a key during the whole render', () => {
    const collector = createLiveTransferCollector();
    const readBundle = () => bundledHome;

    collector.resolveDictionary(bundledHome, 'fr', readBundle);

    // The live content arrived mid-render
    expect(
      collector.resolveDictionary(bundledHome, 'fr', () => createLiveHome('fr'))
    ).toBe(bundledHome);
    expect(collector.close()).toBeUndefined();
  });

  it('renders the build for what is read too late to be sent', () => {
    const collector = createLiveTransferCollector();
    const liveHome = createLiveHome('fr');
    collector.resolveDictionary(bundledHome, 'fr', () => liveHome);

    expect(collector.close()?.dictionaries).toHaveLength(1);

    expect(
      collector.resolveDictionary(bundledHome, 'fr', () => bundledHome)
    ).toBe(liveHome);
    expect(
      collector.resolveDictionary(bundledHome, 'en', () => createLiveHome('en'))
    ).toBe(bundledHome);
    expect(collector.resolveFlags({ beta: true })).toBeUndefined();
    expect(collector.close()?.dictionaries).toHaveLength(1);
  });

  it('is read once from the data block of the page', () => {
    const collector = createLiveTransferCollector();
    const liveHome = createLiveHome('fr');
    collector.resolveDictionary(bundledHome, 'fr', () => liveHome);
    const markup = getLiveTransferElement(collector.close());

    expect(markup.match(/<\/script>/g)).toHaveLength(1);

    const elements = [
      {
        textContent: markup.slice(markup.indexOf('>') + 1, -'</script>'.length),
        removeAttribute: () => elements.pop(),
      },
    ];
    vi.stubGlobal('document', { getElementById: () => elements[0] ?? null });
    resetLiveStore();

    readPendingLiveTransfer();

    expect(elements).toHaveLength(0);
    expect(getTransferredLiveDictionary('home', 'fr')).toMatchObject({
      revision: 'cms-1',
      content: '</script>Live',
    });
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
