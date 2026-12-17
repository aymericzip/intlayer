import { afterEach, describe, expect, it, vi } from 'vitest';
import { connectFlagLiveSync } from './connectFlagLiveSync';

/** Minimal `EventSource` recording the connections opened. */
class FakeEventSource {
  static instances: FakeEventSource[] = [];

  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  close = vi.fn();

  constructor(public url: string) {
    FakeEventSource.instances.push(this);
  }
}

describe('connectFlagLiveSync', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    FakeEventSource.instances = [];
  });

  it('connects nothing without EventSource', () => {
    vi.stubGlobal('EventSource', undefined);
    const onValues = vi.fn();

    const disconnect = connectFlagLiveSync('http://localhost:4000', onValues);

    expect(() => disconnect()).not.toThrow();
    expect(onValues).not.toHaveBeenCalled();
  });

  it('streams the values of each message and closes on disconnect', () => {
    vi.stubGlobal('EventSource', FakeEventSource);
    const onValues = vi.fn();

    const disconnect = connectFlagLiveSync('http://localhost:4000/', onValues);
    const [eventSource] = FakeEventSource.instances;

    expect(eventSource?.url).toBe('http://localhost:4000/flags/events');

    eventSource?.onmessage?.({ data: '{"beta":true}' });
    eventSource?.onmessage?.({ data: 'not json' });
    eventSource?.onmessage?.({ data: '[true]' });

    expect(onValues).toHaveBeenCalledExactlyOnceWith({ beta: true });

    disconnect();

    expect(eventSource?.close).toHaveBeenCalledOnce();
  });

  it('reconnects after an error with a delay that doubles up to the maximum', () => {
    vi.useFakeTimers();
    vi.stubGlobal('EventSource', FakeEventSource);

    connectFlagLiveSync('http://localhost:4000', vi.fn(), {
      initialDelayMs: 1000,
      maxDelayMs: 3000,
    });

    // Each failed connection is closed and retried later, by us
    const failAttempt = (attemptIndex: number) => {
      FakeEventSource.instances[attemptIndex]?.onerror?.();
      expect(FakeEventSource.instances[attemptIndex]?.close).toHaveBeenCalled();
    };

    failAttempt(0);
    vi.advanceTimersByTime(999);
    expect(FakeEventSource.instances).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.instances).toHaveLength(2);

    failAttempt(1);
    vi.advanceTimersByTime(1999);
    expect(FakeEventSource.instances).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.instances).toHaveLength(3);

    // Capped at maxDelayMs
    failAttempt(2);
    vi.advanceTimersByTime(3000);
    expect(FakeEventSource.instances).toHaveLength(4);

    // A successful connection resets the delay
    FakeEventSource.instances[3]?.onopen?.();
    failAttempt(3);
    vi.advanceTimersByTime(1000);
    expect(FakeEventSource.instances).toHaveLength(5);
  });

  it('stops reconnecting once disconnected', () => {
    vi.useFakeTimers();
    vi.stubGlobal('EventSource', FakeEventSource);

    const disconnect = connectFlagLiveSync('http://localhost:4000', vi.fn(), {
      initialDelayMs: 1000,
    });

    FakeEventSource.instances[0]?.onerror?.();
    disconnect();
    vi.advanceTimersByTime(10_000);

    expect(FakeEventSource.instances).toHaveLength(1);
  });
});
