import type { Dictionary } from '@intlayer/types/dictionary';
import { render } from '@solidjs/testing-library';
import * as Solid from 'solid-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isSolidTwo } from '../solidCompat';

const mockConfig = vi.hoisted(() => ({
  editor: {
    enabled: false,
    liveSync: true,
    liveSyncURL: 'http://localhost:4000',
  },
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
  resetLiveConnection,
  resetLiveStore,
} from '@intlayer/core/live';
import { useDictionary } from './useDictionary';

/** Applies pending writes now: Solid 2 batches them until the next flush. */
const flushUpdates = (): void => {
  if (isSolidTwo) (Solid as unknown as { flush: () => void }).flush();
};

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

const HomeTitle = () => {
  const content = useDictionary(bundledHome, 'fr') as unknown as {
    title: unknown;
  };

  return <h1>{String(content.title)}</h1>;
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

describe('useDictionary with live sync (Solid)', () => {
  it('updates when the dictionary changes in the CMS', async () => {
    const { container, unmount } = render(() => <HomeTitle />);
    flushUpdates();

    expect(container.textContent).toBe('Groupé');

    applyLiveState({ dictionaries: { home: 'cms-1' } });
    await flushPromises();
    flushUpdates();

    expect(container.textContent).toBe('Modifié dans le CMS');
    unmount();
  });
});
