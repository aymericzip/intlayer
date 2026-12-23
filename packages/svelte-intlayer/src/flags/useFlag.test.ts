import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FlagStore } from '@intlayer/core/flags';
import { get } from 'svelte/store';

const flagStoreReference = vi.hoisted(() => ({
  current: undefined as FlagStore | undefined,
}));

// The real configuration needs esbuild, which jsdom breaks: the store runs on
// its own values
vi.mock('@intlayer/config/built', () => ({
  analytics: {},
  auth: {},
  dictionary: {},
  editor: {},
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { storage: { cookies: [], localStorage: [], headers: [] } },
  studio: {},
}));
vi.mock('@intlayer/entry/flags', () => ({ getFlags: () => ({}) }));

vi.mock('@intlayer/core/flags', async (importOriginal) => {
  const flagModule =
    await importOriginal<typeof import('@intlayer/core/flags')>();

  return {
    ...flagModule,
    getFlagStore: () => flagStoreReference.current,
    // A rule serves French visitors, else the values are those of the store
    getVisitorFlags: (context?: { locale?: string }) =>
      context?.locale === 'fr'
        ? { layout: 'french' }
        : flagStoreReference.current?.getValues(),
    // No server render: hydrating reads the values of the store
    getHydrationFlags: () => flagStoreReference.current?.getValues(),
    getDecidedHydrationFlags: () => flagStoreReference.current?.getValues(),
  };
});

/** Closes the live connection when the last listener leaves. */
const stopConnection = vi.fn();

const createLayoutStore = async (): Promise<FlagStore> => {
  const { createFlagStore } = await vi.importActual<
    typeof import('@intlayer/core/flags')
  >('@intlayer/core/flags');

  return createFlagStore({
    readInitialValues: () => ({ layout: 'grid' }),
    onFirstSubscriber: () => stopConnection,
  });
};

import { intlayerStore } from '../client/intlayerStore';
import { useFlag, useFlags } from './useFlag';

describe('useFlag (Svelte)', () => {
  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    stopConnection.mockClear();
  });

  it('holds the value and follows the flag while subscribed', () => {
    const layout = useFlag('layout');
    const receivedValues: unknown[] = [];

    expect(get(layout)).toBe('grid');

    const unsubscribe = layout.subscribe((value) => receivedValues.push(value));
    flagStoreReference.current?.setValues({ layout: 'list' });
    unsubscribe();

    expect(receivedValues).toEqual(['grid', 'list']);
    // The get() above subscribed and left once already
    expect(stopConnection).toHaveBeenCalledTimes(2);
  });

  it('holds every value by key', () => {
    expect(get(useFlags())).toEqual({ layout: 'grid' });
  });

  it('decides for the current locale, and again when it changes', async () => {
    const receivedValues: unknown[] = [];

    intlayerStore.setLocale('en');
    const unsubscribe = useFlag('layout').subscribe((value) =>
      receivedValues.push(value)
    );
    await Promise.resolve();
    intlayerStore.setLocale('fr');
    unsubscribe();
    intlayerStore.setLocale('en');

    expect(receivedValues).toEqual(['grid', 'french']);
  });
});
