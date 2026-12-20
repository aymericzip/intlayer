import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { FlagStore } from '@intlayer/core/flags';
import { render } from '@solidjs/web';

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

/** Lets the effects of a Solid update run. */
const flushEffects = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useFlag (Solid)', () => {
  let dispose: VoidFunction | undefined;

  beforeEach(async () => {
    flagStoreReference.current = await createLayoutStore();
    stopConnection.mockClear();
  });

  afterEach(() => {
    dispose?.();
    dispose = undefined;
    document.body.innerHTML = '';
  });

  it('renders the value and updates when the flag changes', async () => {
    const container = document.createElement('div');
    document.body.append(container);
    const LayoutFlag = () => {
      const layout = useFlag('layout');

      return <span>{String(layout())}</span>;
    };

    dispose = render(() => <LayoutFlag />, container);
    await flushEffects();
    expect(container.textContent).toBe('grid');

    flagStoreReference.current?.setValues({ layout: 'list' });
    await flushEffects();
    expect(container.textContent).toBe('list');

    dispose();
    dispose = undefined;
    expect(stopConnection).toHaveBeenCalledOnce();
  });
});
