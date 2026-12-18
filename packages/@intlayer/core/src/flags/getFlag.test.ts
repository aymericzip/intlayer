import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const editorConfiguration = vi.hoisted(() => ({
  current: {} as { liveSync?: boolean; liveSyncURL?: string },
}));

vi.mock('@intlayer/config/built', () => ({
  get editor() {
    return editorConfiguration.current;
  },
}));

// Values written in the bundle at build time
vi.mock('@intlayer/entry/flags', () => {
  const buildValues = { beta: false };

  return { getFlags: () => buildValues };
});

/** Lets the pending promise callbacks run. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Loads a fresh `getFlag` module: its store is a process singleton. */
const loadGetFlag = async () => {
  vi.resetModules();

  return import('./getFlag');
};

describe('getFlag on a server', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        headers: new Headers({ ETag: '"k2x9"' }),
        json: async () => ({ flags: { beta: true }, dictionaries: {} }),
      }))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serves the build values, then those of the live server', async () => {
    editorConfiguration.current = {
      liveSync: true,
      liveSyncURL: 'http://localhost:4000',
    };
    const { getFlag } = await loadGetFlag();

    expect(getFlag('beta')).toBe(false);
    await flushPromises();

    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:4000/_intlayer/state',
      expect.anything()
    );
    expect(getFlag('beta')).toBe(true);
  });

  it('keeps the build values for a component render', async () => {
    editorConfiguration.current = {
      liveSync: true,
      liveSyncURL: 'http://localhost:4000',
    };
    const { getFlag, getHydrationFlags } = await loadGetFlag();

    getFlag('beta');
    await flushPromises();

    expect(getFlag('beta')).toBe(true);
    expect(getHydrationFlags()).toEqual({ beta: false });
  });

  it('never requests the live server without live sync', async () => {
    editorConfiguration.current = { liveSync: false };
    const { getFlag } = await loadGetFlag();

    getFlag('beta');
    await flushPromises();

    expect(fetch).not.toHaveBeenCalled();
    expect(getFlag('beta')).toBe(false);
  });
});
