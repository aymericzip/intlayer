import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { act, createElement, type FC } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useFrameReconnection } from './useFrameReconnection';

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const INTERVAL_MS = 1_000;
const RETRY_DELAY_MS = 5_000;

let root: Root;
let isReachable: boolean;
const reloadFrame = vi.fn();

const Probe: FC<{ isDisconnected: boolean }> = ({ isDisconnected }) => {
  useFrameReconnection({
    applicationURL: 'http://localhost:3000',
    isDisconnected,
    reloadFrame,
    intervalMs: INTERVAL_MS,
    retryDelayMs: RETRY_DELAY_MS,
  });

  return null;
};

const render = (isDisconnected: boolean) =>
  act(() => root.render(createElement(Probe, { isDisconnected })));

/** Runs the given number of probe intervals and lets their fetches settle. */
const nextProbe = async (probeCount = 1) => {
  for (let probeIndex = 0; probeIndex < probeCount; probeIndex++) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(INTERVAL_MS);
    });
  }
};

beforeEach(() => {
  vi.useFakeTimers();
  isReachable = true;
  reloadFrame.mockClear();
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      isReachable ? Promise.resolve(new Response()) : Promise.reject()
    )
  );
  root = createRoot(document.createElement('div'));
});

afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('useFrameReconnection', () => {
  it('does nothing while connected', async () => {
    render(false);
    await nextProbe();

    expect(fetch).not.toHaveBeenCalled();
    expect(reloadFrame).not.toHaveBeenCalled();
  });

  it('waits for the retry delay before reloading a reachable application', async () => {
    render(true);
    await nextProbe(4);

    expect(reloadFrame).not.toHaveBeenCalled();

    await nextProbe();

    expect(reloadFrame).toHaveBeenCalledTimes(1);

    await nextProbe(4);

    expect(reloadFrame).toHaveBeenCalledTimes(1);
  });

  it('waits for the retry delay again when a reloaded frame fails again', async () => {
    render(true);
    await nextProbe(5);

    expect(reloadFrame).toHaveBeenCalledTimes(1);

    // The frame `load` event hides the failure until the next timeout
    render(false);
    render(true);
    await nextProbe(4);

    expect(reloadFrame).toHaveBeenCalledTimes(1);

    await nextProbe();

    expect(reloadFrame).toHaveBeenCalledTimes(2);
  });

  it('reloads as soon as the application answers after being down', async () => {
    isReachable = false;
    render(true);
    await nextProbe();

    expect(reloadFrame).not.toHaveBeenCalled();

    isReachable = true;
    await nextProbe();

    expect(reloadFrame).toHaveBeenCalledTimes(1);
  });
});
