import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
  };
  return { ...config, default: config };
});

import {
  getBrowserForcedFlagValues,
  getFlagContext,
  parseForcedFlagValues,
  resetBrowserFlagContext,
} from './flagContext';

/** Session storage key of the forced values (see `flagContext.ts`). */
const FORCED_VALUES_STORAGE_KEY = '__intlayer_flag_force__';

/** Browser globals the flag context reads, with a mutable location. */
type FakeBrowser = {
  location: { search: string; pathname: string };
  storage: Map<string, string>;
  isStorageBlocked: boolean;
};

/** Stubs `window`, `document` and `navigator` with a fake browser. */
const stubBrowser = (search: string): FakeBrowser => {
  const browser: FakeBrowser = {
    location: { search, pathname: '/' },
    storage: new Map(),
    isStorageBlocked: false,
  };

  const assertStorageAvailable = () => {
    if (browser.isStorageBlocked) throw new Error('SecurityError');
  };

  vi.stubGlobal('window', {
    location: browser.location,
    innerWidth: 1280,
    sessionStorage: {
      getItem: (key: string) => {
        assertStorageAvailable();
        return browser.storage.get(key) ?? null;
      },
      setItem: (key: string, value: string) => {
        assertStorageAvailable();
        browser.storage.set(key, value);
      },
    },
  });
  vi.stubGlobal('document', { cookie: '' });
  vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Macintosh)' });

  return browser;
};

describe('parseForcedFlagValues', () => {
  it('reads booleans and strings', () => {
    expect(
      parseForcedFlagValues('?intlayer_force=beta:true,accent:emerald')
    ).toEqual({ beta: true, accent: 'emerald' });
  });

  it('returns undefined without the parameter', () => {
    expect(parseForcedFlagValues('?other=1')).toBeUndefined();
  });
});

describe('getBrowserForcedFlagValues', () => {
  beforeEach(() => {
    resetBrowserFlagContext();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetBrowserFlagContext();
  });

  it('returns undefined outside a browser', () => {
    expect(getBrowserForcedFlagValues()).toBeUndefined();
  });

  it('saves the values of the URL for the next pages', () => {
    const browser = stubBrowser('?intlayer_force=accent:emerald');

    expect(getBrowserForcedFlagValues()).toEqual({ accent: 'emerald' });
    expect(browser.storage.get(FORCED_VALUES_STORAGE_KEY)).toBe(
      '{"accent":"emerald"}'
    );
  });

  it('reads the URL again once a router restores a hidden query', () => {
    // A pre-rendered Nuxt page hydrates on the path without the query
    const browser = stubBrowser('');

    expect(getBrowserForcedFlagValues()).toEqual({});

    browser.location.search = '?intlayer_force=accent:emerald';

    expect(getBrowserForcedFlagValues()).toEqual({ accent: 'emerald' });
  });

  it('keeps the values read before a router hides the query', () => {
    const browser = stubBrowser('?intlayer_force=accent:emerald');
    const forcedValues = getBrowserForcedFlagValues();

    browser.location.search = '';

    expect(getBrowserForcedFlagValues()).toBe(forcedValues);

    browser.location.search = '?intlayer_force=accent:emerald';

    expect(getBrowserForcedFlagValues()).toBe(forcedValues);
  });

  it('serves the values saved by an earlier page', () => {
    const browser = stubBrowser('');
    browser.storage.set(FORCED_VALUES_STORAGE_KEY, '{"beta":true}');

    expect(getBrowserForcedFlagValues()).toEqual({ beta: true });
  });

  it('lets a later query replace the forced values', () => {
    const browser = stubBrowser('?intlayer_force=accent:emerald');

    getBrowserForcedFlagValues();
    browser.location.search = '?intlayer_force=accent:amber';

    expect(getBrowserForcedFlagValues()).toEqual({ accent: 'amber' });
    expect(browser.storage.get(FORCED_VALUES_STORAGE_KEY)).toBe(
      '{"accent":"amber"}'
    );
  });

  it('keeps the values of the URL when the storage is blocked', () => {
    const browser = stubBrowser('?intlayer_force=accent:emerald');
    browser.isStorageBlocked = true;

    expect(getBrowserForcedFlagValues()).toEqual({ accent: 'emerald' });

    browser.location.search = '';

    expect(getBrowserForcedFlagValues()).toEqual({ accent: 'emerald' });
  });

  it('ignores an unreadable saved entry', () => {
    const browser = stubBrowser('');
    browser.storage.set(FORCED_VALUES_STORAGE_KEY, '{not json');

    expect(getBrowserForcedFlagValues()).toEqual({});
  });
});

describe('getFlagContext in a browser', () => {
  beforeEach(() => {
    resetBrowserFlagContext();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetBrowserFlagContext();
  });

  it('forces the values of a query restored after the first read', () => {
    const browser = stubBrowser('');

    expect(getFlagContext({ locale: 'en' }).forced).toBeUndefined();

    browser.location.search = '?intlayer_force=accent:emerald';

    expect(getFlagContext({ locale: 'en' }).forced).toEqual({
      accent: 'emerald',
    });
  });

  it('keeps the forced values saved before the query was hidden', () => {
    const browser = stubBrowser('?intlayer_force=accent:emerald');

    getBrowserForcedFlagValues();
    browser.location.search = '';

    expect(getFlagContext({ locale: 'fr' })).toMatchObject({
      locale: 'fr',
      device: 'desktop',
      forced: { accent: 'emerald' },
    });
  });
});
