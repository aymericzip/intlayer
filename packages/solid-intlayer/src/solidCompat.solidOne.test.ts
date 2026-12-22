import { afterEach, describe, expect, it, vi } from 'bun:test';
import * as SolidOne from '../node_modules/solid-js-v1/dist/solid.js';

vi.mock('solid-js', () => ({ ...SolidOne }));

const hydration = SolidOne.sharedConfig as {
  context?: { id: string; count: number };
  getNextContextId?: () => string;
};

/** Hydration context left to the component once it has read `load()`. */
const getContextAfterRead = async (load: () => string | Promise<string>) => {
  const { createAsyncValue, trackAsyncValue } = await import('./solidCompat');

  return SolidOne.createRoot((dispose) => {
    hydration.context = { id: 'root', count: 0 };
    hydration.getNextContextId = () => 'root0';

    trackAsyncValue(createAsyncValue(() => 'en', load));

    const { context } = hydration;
    dispose();

    return context;
  });
};

describe('trackAsyncValue while Solid 1 hydrates', () => {
  afterEach(() => {
    hydration.context = undefined;
  });

  it('keeps hydrating when the content is in memory', async () => {
    expect(await getContextAfterRead(() => 'Title')).toBeDefined();
  });

  it('stops claiming server nodes when the content is still loading', async () => {
    expect(
      await getContextAfterRead(() => new Promise<string>(() => undefined))
    ).toBeUndefined();
  });
});
