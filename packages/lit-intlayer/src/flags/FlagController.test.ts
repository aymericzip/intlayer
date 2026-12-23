import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FlagStore } from '@intlayer/core/flags';
import type { ReactiveController, ReactiveControllerHost } from 'lit';

const flagStoreReference = vi.hoisted(() => ({
  current: undefined as FlagStore | undefined,
}));

/** Values the server rendered. */
const hydrationFlagsReference = vi.hoisted(() => ({
  current: { layout: 'grid' } as Record<string, unknown>,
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
    getHydrationFlags: () => hydrationFlagsReference.current,
    getDecidedHydrationFlags: () => hydrationFlagsReference.current,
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

import { getIntlayerClient } from '../client/installIntlayer';
import { useFlag } from './FlagController';

/** Host recording its controllers and update requests. */
const createHost = () => {
  const controllers: ReactiveController[] = [];
  const host = {
    addController: (controller: ReactiveController) => {
      controllers.push(controller);
    },
    removeController: () => undefined,
    requestUpdate: vi.fn(),
    updateComplete: Promise.resolve(true),
  } satisfies ReactiveControllerHost;

  return { host, controllers };
};

describe('useFlag (Lit)', () => {
  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    hydrationFlagsReference.current = { layout: 'grid' };
    stopConnection.mockClear();
  });

  it('updates the host when the flag changes, while connected', async () => {
    const { host, controllers } = createHost();
    const layout = useFlag(host, 'layout');

    expect(controllers).toEqual([layout]);
    expect(layout.value).toBe('grid');

    layout.hostConnected();
    layout.hostUpdated();
    await Promise.resolve();
    flagStoreReference.current?.setValues({ layout: 'grid', other: true });
    expect(host.requestUpdate).not.toHaveBeenCalled();

    flagStoreReference.current?.setValues({ layout: 'list' });
    expect(layout.value).toBe('list');
    expect(host.requestUpdate).toHaveBeenCalledOnce();

    layout.hostDisconnected();
    expect(stopConnection).toHaveBeenCalledOnce();
  });

  it('renders the server values until its first update', async () => {
    hydrationFlagsReference.current = { layout: 'list' };
    const { host } = createHost();
    const layout = useFlag(host, 'layout');

    layout.hostConnected();
    expect(layout.value).toBe('list');
    expect(host.requestUpdate).not.toHaveBeenCalled();

    layout.hostUpdated();
    expect(layout.value).toBe('grid');
    // Not from `updated()`: Lit would warn `change-in-update`
    expect(host.requestUpdate).not.toHaveBeenCalled();

    await Promise.resolve();
    expect(host.requestUpdate).toHaveBeenCalledOnce();

    layout.hostDisconnected();
  });

  it('decides for the locale of the client, and again when it changes', async () => {
    const { host } = createHost();
    const layout = useFlag(host, 'layout');

    getIntlayerClient().setLocale('en');
    layout.hostConnected();
    layout.hostUpdated();
    await Promise.resolve();
    expect(layout.value).toBe('grid');

    getIntlayerClient().setLocale('fr');
    expect(layout.value).toBe('french' as never);
    expect(host.requestUpdate).toHaveBeenCalledOnce();

    layout.hostDisconnected();
    getIntlayerClient().setLocale('en');
    expect(host.requestUpdate).toHaveBeenCalledOnce();
  });
});
