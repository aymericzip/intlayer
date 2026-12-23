import { describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { createMemo, createRoot, getOwner } from 'solid-js';

vi.mock('@intlayer/config/built', () => ({
  internationalization: { defaultLocale: 'en', locales: ['en'] },
  editor: { enabled: false },
  routing: { storage: { cookies: [], localStorage: [], sessionStorage: [] } },
  // Read by the Node build of the flags entry: no generated entry there
  system: { mainDir: '/intlayer-test-without-entry' },
}));

const dictionary = {
  key: 'landing',
  content: { title: 'Title' },
} as const satisfies Dictionary;

/** Hydration id Solid gives to what a component creates after `readContent`. */
const getNextHydrationId = (readContent: () => unknown): string | undefined =>
  createRoot(
    (dispose) => {
      let nextId: string | undefined;

      readContent();
      createMemo(() => {
        nextId = (getOwner() as { id?: string } | null)?.id;
      });
      dispose();

      return nextId;
    },
    { id: 'root' }
  );

describe('hydration ids', () => {
  it('stay aligned between the server read and the dynamic browser read', async () => {
    const { useDictionary } = await import('./useDictionary');
    const { useDictionaryDynamic } =
      await import('../client/useDictionaryDynamic');

    const serverId = getNextHydrationId(() => useDictionary(dictionary, 'en'));
    const browserId = getNextHydrationId(() =>
      useDictionaryDynamic(
        { en: () => Promise.resolve(dictionary) },
        'landing',
        'en'
      )
    );

    expect(serverId).toBeString();
    expect(serverId).not.toBe(getNextHydrationId(() => undefined));
    expect(browserId).toBe(serverId);
  });
});
