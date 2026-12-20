import { beforeEach, describe, expect, it, vi } from 'bun:test';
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

describe('useFlag (vanilla)', () => {
  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    stopConnection.mockClear();
  });

  it('reads the current value and notifies its changes only', () => {
    const layout = useFlag('layout');
    const callback = vi.fn();

    const unsubscribe = layout.subscribe(callback);
    flagStoreReference.current?.setValues({ layout: 'grid', other: true });
    flagStoreReference.current?.setValues({ layout: 'list' });
    unsubscribe();

    expect(layout.value).toBe('list');
    expect(callback).toHaveBeenCalledOnce();
    expect(callback).toHaveBeenCalledWith('list');
    expect(stopConnection).toHaveBeenCalledOnce();
  });
});
