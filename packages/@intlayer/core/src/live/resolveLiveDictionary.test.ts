import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => ({
  liveContent: { enabled: true, url: 'http://localhost:4000' },
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
}));

import type { Dictionary } from '@intlayer/types/dictionary';
import { getDictionary } from '../interpreter/getDictionary';
import { resetLiveConnection } from './liveConnection';
import {
  applyLiveState,
  readWithLiveMode,
  resetLiveStore,
  seedLiveTransfer,
  withoutLiveOverlay,
} from './liveStore';
import {
  resolveLiveDictionary,
  subscribeLiveDictionary,
} from './resolveLiveDictionary';

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

const bundledHome = {
  key: 'home',
  revision: 'build',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'Bundled', fr: 'Groupé' },
    },
  },
};

beforeEach(() => {
  resetLiveStore();
  resetLiveConnection();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.endsWith('/state')
        ? {
            ok: true,
            status: 200,
            headers: new Headers({ ETag: '"tag-1"' }),
            json: async () => ({ dictionaries: { home: 'cms-1' } }),
          }
        : {
            ok: true,
            json: async () => ({
              key: 'home',
              locale: 'fr',
              content: { title: 'Modifié dans le CMS' },
            }),
          }
    )
  );
});

afterEach(() => vi.unstubAllGlobals());

describe('getDictionary with live sync', () => {
  it('serves the bundle, then the content changed in the CMS', async () => {
    expect(getDictionary(bundledHome, 'fr').title).toBe('Groupé');

    // The read polled the state, which loads the changed dictionary
    await flushPromises();
    await flushPromises();

    expect(getDictionary(bundledHome, 'fr').title).toBe('Modifié dans le CMS');
    expect(getDictionary(bundledHome, 'en').title).toBe('Bundled');
  });

  it('keeps the bundle inside withoutLiveOverlay', async () => {
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    getDictionary(bundledHome, 'fr');
    await flushPromises();

    expect(
      withoutLiveOverlay(() => getDictionary(bundledHome, 'fr').title)
    ).toBe('Groupé');
    expect(getDictionary(bundledHome, 'fr').title).toBe('Modifié dans le CMS');
  });
});

describe('resolveLiveDictionary', () => {
  it('leaves qualified dictionaries and unknown locales alone', () => {
    const group = { key: 'home', qualifierTypes: ['variant'], content: {} };

    expect(resolveLiveDictionary(group as never, 'fr')).toBe(group);
    expect(resolveLiveDictionary(bundledHome, undefined)).toBe(bundledHome);
  });
});

describe('readWithLiveMode', () => {
  it('lets the server render choose the dictionary in live mode', async () => {
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    resolveLiveDictionary(bundledHome, 'fr');
    await flushPromises();
    const resolveDictionary = vi.fn(
      (_dictionary: Dictionary, _locale: string, readLive: () => Dictionary) =>
        readLive()
    );

    const title = readWithLiveMode(
      'live',
      () => getDictionary(bundledHome, 'fr').title,
      resolveDictionary
    );

    expect(title).toBe('Modifié dans le CMS');
    expect(resolveDictionary).toHaveBeenCalledWith(
      bundledHome,
      'fr',
      expect.any(Function)
    );
  });

  it('hydrates with what the server rendered, never what arrived since', async () => {
    applyLiveState({ dictionaries: { home: 'cms-1' } });
    resolveLiveDictionary(bundledHome, 'fr');
    await flushPromises();

    expect(
      readWithLiveMode('hydration', () =>
        resolveLiveDictionary(bundledHome, 'fr')
      )
    ).toBe(bundledHome);

    seedLiveTransfer({
      dictionaries: [
        {
          key: 'home',
          locale: 'en',
          revision: 'cms-1',
          content: { title: 'Rendered' },
        },
      ],
    });

    expect(
      readWithLiveMode('hydration', () =>
        resolveLiveDictionary(bundledHome, 'en')
      )
    ).toMatchObject({ content: { title: 'Rendered' } });
  });

  it('still loads a newer revision read while hydrating', async () => {
    const listener = vi.fn();
    subscribeLiveDictionary('home', listener);
    applyLiveState({ dictionaries: { home: 'cms-1' } });

    expect(
      readWithLiveMode('hydration', () =>
        resolveLiveDictionary(bundledHome, 'fr')
      )
    ).toBe(bundledHome);

    await flushPromises();

    expect(listener).toHaveBeenCalledOnce();
    expect(resolveLiveDictionary(bundledHome, 'fr')).toMatchObject({
      content: { title: 'Modifié dans le CMS' },
    });
  });
});
