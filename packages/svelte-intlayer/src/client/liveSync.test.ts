import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';

vi.mock('@intlayer/config/built', () => {
  const internationalization = { defaultLocale: 'en', locales: ['en', 'fr'] };
  const routing = {
    storage: { cookies: [], localStorage: [], sessionStorage: [] },
  };
  const liveContent = { enabled: true, url: 'http://localhost:4000' };
  return {
    internationalization,
    routing,
    liveContent,
    default: { internationalization, routing, liveContent },
  };
});

vi.mock('./intlayerContext', () => ({
  getIntlayerContext: () => undefined,
}));

// The plugins of the binding are not under test: plain interpretation
vi.mock('../getDictionary', async () => ({
  getDictionary: (await import('@intlayer/core/interpreter')).getDictionary,
}));

import {
  applyLiveState,
  resetLiveConnection,
  resetLiveStore,
} from '@intlayer/core/live';
import { useDictionary } from './useDictionary';

const bundledHome = {
  key: 'home',
  revision: 'build',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'Bundled', fr: 'Groupé' },
    },
  },
} as unknown as Dictionary;

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  resetLiveStore();
  resetLiveConnection();
  vi.stubGlobal('EventSource', undefined);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.includes('/dictionaries/')
        ? {
            ok: true,
            json: async () => ({
              key: 'home',
              locale: 'fr',
              content: { title: 'Modifié dans le CMS' },
            }),
          }
        : { ok: false, status: 503, headers: new Headers() }
    )
  );
});

afterEach(() => {
  resetLiveConnection();
  vi.unstubAllGlobals();
});

describe('useDictionary with live sync (Svelte)', () => {
  it('publishes the content changed in the CMS', async () => {
    const titles: string[] = [];
    const unsubscribe = useDictionary(bundledHome, 'fr').subscribe((content) =>
      titles.push(String((content as { title: unknown }).title))
    );

    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();
    unsubscribe();

    expect(titles).toEqual(['Groupé', 'Modifié dans le CMS']);
  });
});
