import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import { scheduleLayoutRead } from './scheduleLayoutRead';

let queuedFrames: FrameRequestCallback[] = [];
/** Callbacks of the observers waiting for the next layout. */
let layoutCallbacks = new Set<() => void>();

class ResizeObserverMock {
  constructor(private readonly callback: () => void) {}
  observe() {
    layoutCallbacks.add(this.callback);
  }
  unobserve() {}
  disconnect() {
    layoutCallbacks.delete(this.callback);
  }
}

const runFrame = () => {
  const frames = queuedFrames;
  queuedFrames = [];

  for (const frame of frames) frame(performance.now());
};

const runLayout = () => {
  for (const callback of layoutCallbacks) callback();
};

beforeEach(() => {
  queuedFrames = [];
  layoutCallbacks = new Set();
  vi.stubGlobal('ResizeObserver', ResizeObserverMock);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    queuedFrames.push(callback)
  );
  vi.stubGlobal('cancelAnimationFrame', () => {
    queuedFrames = [];
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('scheduleLayoutRead', () => {
  test('runs every read once the frame is laid out', () => {
    const runOrder: string[] = [];

    scheduleLayoutRead(() => runOrder.push('first'));
    scheduleLayoutRead(() => runOrder.push('second'));

    runFrame();
    expect(runOrder).toEqual([]);
    expect(layoutCallbacks.size).toBe(1);

    runLayout();
    expect(runOrder).toEqual(['first', 'second']);
    expect(layoutCallbacks.size).toBe(0);
  });

  test('defers a read queued from another one to the next frame', () => {
    const followUpRead = vi.fn();

    scheduleLayoutRead(() => {
      scheduleLayoutRead(followUpRead);
    });

    runFrame();
    runLayout();
    expect(followUpRead).not.toHaveBeenCalled();

    runFrame();
    runLayout();
    expect(followUpRead).toHaveBeenCalledTimes(1);
  });

  test('skips a cancelled read, before and after its frame', () => {
    const earlyRead = vi.fn();
    const lateRead = vi.fn();

    scheduleLayoutRead(earlyRead)();
    expect(queuedFrames).toHaveLength(0);

    const cancelLateRead = scheduleLayoutRead(lateRead);
    runFrame();
    cancelLateRead();
    runLayout();

    expect(earlyRead).not.toHaveBeenCalled();
    expect(lateRead).not.toHaveBeenCalled();
  });

  test('falls back to the frame without ResizeObserver', () => {
    const read = vi.fn();
    vi.stubGlobal('ResizeObserver', undefined);

    scheduleLayoutRead(read);
    runFrame();

    expect(read).toHaveBeenCalledTimes(1);
  });
});
