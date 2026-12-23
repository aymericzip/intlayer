import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FlagStore } from '@intlayer/core/flags';
import { type App, createApp, defineComponent, h, nextTick } from 'vue';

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

import {
  createIntlayerClient,
  INTLAYER_SYMBOL,
} from '../client/installIntlayer';
import { useFlag } from './useFlag';

describe('useFlag (Vue)', () => {
  let application: App | undefined;

  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    stopConnection.mockClear();
  });

  afterEach(() => {
    application?.unmount();
    application = undefined;
  });

  it('renders the value and updates when the flag changes', async () => {
    const container = document.createElement('div');
    application = createApp(
      defineComponent({
        setup: () => {
          const layout = useFlag('layout');

          return () => h('span', String(layout.value));
        },
      })
    );
    application.mount(container);
    expect(container.textContent).toBe('grid');

    flagStoreReference.current?.setValues({ layout: 'list' });
    await nextTick();
    expect(container.textContent).toBe('list');

    application.unmount();
    application = undefined;
    expect(stopConnection).toHaveBeenCalledOnce();
  });

  it('decides for the locale of the provider, and again when it changes', async () => {
    const container = document.createElement('div');
    const client = createIntlayerClient();
    client.setLocale('en');
    application = createApp(
      defineComponent({
        setup: () => {
          const layout = useFlag('layout');

          return () => h('span', String(layout.value));
        },
      })
    );
    application.provide(INTLAYER_SYMBOL, client);
    application.mount(container);
    expect(container.textContent).toBe('grid');

    client.setLocale('fr');
    await nextTick();
    expect(container.textContent).toBe('french');
  });
});
