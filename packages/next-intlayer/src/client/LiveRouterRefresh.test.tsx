import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

const router = vi.hoisted(() => ({ refresh: () => undefined }));

vi.mock('next/navigation.js', () => ({ useRouter: () => router }));

vi.mock('@intlayer/config/built', () => ({
  liveContent: { enabled: true, url: 'http://localhost:4000' },
}));

import {
  applyLiveState,
  resetLiveConnection,
  resetLiveStore,
  setRenderedLiveStateTag,
} from '@intlayer/core/live';
import LiveRouterRefresh, {
  LIVE_REFRESH_DELAY_MS,
  LIVE_REFRESH_SPREAD_MS,
} from './LiveRouterRefresh';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

const mountRefresh = () => {
  root = createRoot(document.createElement('div'));
  act(() => root?.render(<LiveRouterRefresh />));
};

beforeEach(() => {
  vi.useFakeTimers();
  resetLiveStore();
  resetLiveConnection();
  router.refresh = vi.fn();
  // No live server: the connection fails quietly
  vi.stubGlobal('EventSource', undefined);
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: false, status: 503, headers: new Headers() }))
  );
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  resetLiveConnection();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('LiveRouterRefresh', () => {
  it('refreshes once for a burst of changes since the server render', () => {
    setRenderedLiveStateTag('rendered');
    mountRefresh();

    act(() => {
      applyLiveState({ dictionaries: {} }, 'change-1');
      applyLiveState({ dictionaries: {} }, 'change-2');
    });
    act(() => vi.advanceTimersByTime(LIVE_REFRESH_DELAY_MS));

    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('spreads the refreshes of the open pages in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    try {
      setRenderedLiveStateTag('rendered');
      mountRefresh();

      act(() => applyLiveState({ dictionaries: {} }, 'change-1'));
      act(() => vi.advanceTimersByTime(LIVE_REFRESH_DELAY_MS));

      expect(router.refresh).not.toHaveBeenCalled();

      act(() => vi.advanceTimersByTime(LIVE_REFRESH_SPREAD_MS / 2));

      expect(router.refresh).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllEnvs();
      vi.restoreAllMocks();
    }
  });

  it('refreshes when the state came before it mounted', () => {
    // The server had not reached `intlayer live` yet: empty tag
    setRenderedLiveStateTag('');
    applyLiveState({ dictionaries: {} }, 'live');
    mountRefresh();

    act(() => vi.advanceTimersByTime(LIVE_REFRESH_DELAY_MS));

    expect(router.refresh).toHaveBeenCalledOnce();

    // Mounted again (locale layout): the page is already current
    act(() => root?.unmount());
    mountRefresh();
    act(() => vi.advanceTimersByTime(LIVE_REFRESH_DELAY_MS));

    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('does not refresh when the state is the one rendered', () => {
    setRenderedLiveStateTag('rendered');
    mountRefresh();

    act(() => applyLiveState({ dictionaries: {} }, 'rendered'));
    act(() => vi.advanceTimersByTime(LIVE_REFRESH_DELAY_MS));

    expect(router.refresh).not.toHaveBeenCalled();
  });

  it('stops listening once unmounted', () => {
    setRenderedLiveStateTag('rendered');
    mountRefresh();

    act(() => applyLiveState({ dictionaries: {} }, 'change-1'));
    act(() => root?.unmount());
    root = undefined;
    act(() => vi.advanceTimersByTime(LIVE_REFRESH_DELAY_MS));

    expect(router.refresh).not.toHaveBeenCalled();
  });
});
