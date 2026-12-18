// @vitest-environment jsdom
import type { Dictionary } from '@intlayer/types/dictionary';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: {
      enabled: false,
      liveSync: true,
      liveSyncURL: 'http://localhost:4000',
    },
  };
  return { ...config, default: config };
});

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

/** Host recording its controllers and update requests. */
const createHost = () => {
  const controllers: ReactiveController[] = [];
  const host = {
    addController: (controller: ReactiveController) => {
      controllers.push(controller);
      // Connected hosts connect their new controllers at once
      controller.hostConnected?.();
    },
    removeController: () => undefined,
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  } satisfies ReactiveControllerHost;

  return { host, controllers };
};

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

describe('useDictionary with live sync (Lit)', () => {
  it('updates its hosts when the dictionary changes in the CMS', async () => {
    const { host, controllers } = createHost();
    const content = useDictionary(bundledHome, 'fr').observe(host);

    expect(String(content.title)).toBe('Groupé');

    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();

    expect(host.requestUpdate).toHaveBeenCalled();
    expect(String(content.title)).toBe('Modifié dans le CMS');

    for (const controller of controllers) controller.hostDisconnected?.();
  });
});
