import { describe, expect, it, vi } from 'bun:test';

const trackMock = vi.hoisted(() => vi.fn());

vi.mock('@intlayer/analytics/isEnabled', () => ({ isEnabled: true }));
vi.mock('@intlayer/analytics/browser', () => ({
  getGlobalAnalyticsClient: () => ({ track: trackMock }),
}));

import { useTracker } from './useTracker';

/** Lets the dynamic import resolve. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useTracker', () => {
  it('returns the same tracker on every call', () => {
    expect(useTracker()).toBe(useTracker());
  });

  it('forwards the goal and its value to the analytics client', async () => {
    useTracker().track('purchase', { value: 49 });
    await flushPromises();

    expect(trackMock).toHaveBeenCalledWith('purchase', { value: 49 });
  });
});
