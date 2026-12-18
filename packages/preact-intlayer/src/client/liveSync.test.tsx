import type { Dictionary } from '@intlayer/types/dictionary';
import { hydrate, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockConfig = vi.hoisted(() => ({
  editor: {
    enabled: false,
    liveSync: true,
    liveSyncURL: 'http://localhost:4000',
  },
  analytics: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
}));

vi.mock('./useLocaleStorage', () => ({
  localeInStorage: undefined,
  getLocaleInStorage: () => undefined,
  setLocaleInStorage: () => undefined,
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import {
  applyLiveState,
  LIVE_TRANSFER_GLOBAL,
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

const HomeTitle = ({ renderedTitles }: { renderedTitles?: string[] }) => {
  const title = String(useDictionary(bundledHome, 'fr').title);
  renderedTitles?.push(title);

  return <h1>{title}</h1>;
};

let container: HTMLElement;

beforeEach(() => {
  resetLiveStore();
  resetLiveConnection();
  Reflect.deleteProperty(globalThis, LIVE_TRANSFER_GLOBAL);
  container = document.createElement('div');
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
  render(null, container);
  resetLiveConnection();
  vi.unstubAllGlobals();
});

describe('useDictionary with live sync (Preact)', () => {
  it('re-renders when the dictionary changes in the CMS', async () => {
    act(() => render(<HomeTitle />, container));

    expect(container.textContent).toBe('Groupé');

    await act(async () => {
      applyLiveState({ dictionaries: { home: 'cms-1' } });
      await flushPromises();
    });

    expect(container.textContent).toBe('Modifié dans le CMS');
  });

  it('hydrates with what the server rendered', async () => {
    container.innerHTML = '<h1>Groupé</h1>';
    const renderedTitles: string[] = [];

    await act(async () => {
      hydrate(<HomeTitle renderedTitles={renderedTitles} />, container);
    });

    expect(renderedTitles).toEqual(['Groupé']);
  });
});
