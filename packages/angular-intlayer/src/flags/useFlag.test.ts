import { beforeEach, describe, expect, it, vi } from 'bun:test';
import { Injector, runInInjectionContext } from '@angular/core';
import type { FlagStore } from '@intlayer/core/flags';

const flagStoreReference = vi.hoisted(() => ({
  current: undefined as FlagStore | undefined,
}));

// The real configuration needs esbuild, which jsdom breaks: the store runs on
// its own values
vi.mock('@intlayer/config/built', () => ({ editor: {} }));
vi.mock('@intlayer/entry/flags', () => ({ getFlags: () => ({}) }));

vi.mock('@intlayer/core/flags', async (importOriginal) => {
  const flagModule =
    await importOriginal<typeof import('@intlayer/core/flags')>();

  return {
    ...flagModule,
    getFlagStore: () => flagStoreReference.current,
    // Without rules, the values served are those of the store
    getVisitorFlags: () => flagStoreReference.current?.getValues(),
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

import { useFlag } from './useFlag';

describe('useFlag (Angular)', () => {
  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    stopConnection.mockClear();
  });

  it('holds the value and follows the flag until destroyed', () => {
    // An environment injector is its own DestroyRef
    const injector = Injector.create({ providers: [] }) as Injector & {
      destroy: () => void;
    };

    const layout = runInInjectionContext(injector, () => useFlag('layout'));
    expect(layout()).toBe('grid');

    flagStoreReference.current?.setValues({ layout: 'list' });
    expect(layout()).toBe('list');

    injector.destroy();
    expect(stopConnection).toHaveBeenCalledOnce();
  });
});
