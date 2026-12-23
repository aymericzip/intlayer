import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';

const { sources, getOAuth2AccessToken } = vi.hoisted(() => ({
  sources: [] as {
    onopen?: () => void;
    onerror?: (event: { message?: string; code?: number }) => void;
    close: () => void;
  }[],
  getOAuth2AccessToken: vi.fn(),
}));

vi.mock('@intlayer/api', () => ({
  getIntlayerAPIProxy: () => ({ oAuth: { getOAuth2AccessToken } }),
}));

vi.mock('eventsource', () => ({
  EventSource: class {
    close = vi.fn();

    constructor() {
      sources.push(this);
    }
  },
}));

const { IntlayerEventListener } = await import('./IntlayerEventListener');

const createListener = () =>
  new IntlayerEventListener({
    log: { mode: 'disabled' },
    studio: { backendURL: 'http://localhost' },
    auth: {},
  } as unknown as IntlayerConfig);

/** Runs the pending timers, then the connection they start. */
const advance = async (delay: number) => {
  vi.advanceTimersByTime(delay);

  for (let tick = 0; tick < 5; tick++) await Promise.resolve();
};

beforeEach(() => {
  vi.useFakeTimers();
  sources.length = 0;
  getOAuth2AccessToken.mockResolvedValue({ data: { accessToken: 'token' } });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('IntlayerEventListener', () => {
  it('reconnects after any network error, however long it lasts', async () => {
    const listener = createListener();
    await listener.initialize();

    for (let attempt = 1; attempt <= 10; attempt++) {
      sources.at(-1)?.onerror?.({ message: 'fetch failed' });
      expect(sources.at(-1)?.close).toHaveBeenCalled();
      await advance(30_000);
      expect(sources).toHaveLength(attempt + 1);
    }

    listener.cleanup();
  });

  it('reports each reopened connection', async () => {
    const listener = createListener();
    const onConnectionOpen = vi.fn();
    listener.onConnectionOpen = onConnectionOpen;
    await listener.initialize();

    sources[0]?.onopen?.();
    sources[0]?.onerror?.({ message: 'terminated' });
    await advance(1000);
    sources[1]?.onopen?.();
    listener.cleanup();

    expect(onConnectionOpen).toHaveBeenCalledTimes(2);
  });

  it('stops when Studio refuses the connection, or once cleaned up', async () => {
    const refusedListener = createListener();
    await refusedListener.initialize();
    sources[0]?.onerror?.({ message: 'Non-200 status code (403)', code: 403 });
    await advance(60_000);
    expect(sources).toHaveLength(1);

    const stoppedListener = createListener();
    await stoppedListener.initialize();
    sources[1]?.onerror?.({ message: 'terminated' });
    stoppedListener.cleanup();
    await advance(60_000);
    expect(sources).toHaveLength(2);
  });
});
