import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { Injector, runInInjectionContext, signal } from '@angular/core';
import type { Dictionary } from '@intlayer/types/dictionary';

const mockConfig = vi.hoisted(() => ({
  liveContent: { enabled: true, url: 'http://localhost:4000' },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', storage: [] },
  analytics: { enabled: false },
  editor: { enabled: false },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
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
import { INTLAYER_TOKEN } from './intlayerToken';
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

describe('useDictionary with live sync (Angular)', () => {
  it('follows the content changed in the CMS until destroyed', async () => {
    // An environment injector is its own DestroyRef
    const injector = Injector.create({
      providers: [
        { provide: INTLAYER_TOKEN, useValue: { locale: signal('fr') } },
      ],
    }) as Injector & { destroy: () => void };

    const content = runInInjectionContext(injector, () =>
      useDictionary(bundledHome, 'fr')
    );
    const readTitle = () => String((content() as { title: unknown }).title);

    expect(readTitle()).toBe('Groupé');

    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();

    expect(readTitle()).toBe('Modifié dans le CMS');

    injector.destroy();
    applyLiveState({ dictionaries: { home: 'build' } });

    expect(readTitle()).toBe('Modifié dans le CMS');
  });
});
