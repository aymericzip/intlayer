import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const editorConfiguration = vi.hoisted(() => ({
  current: { liveSync: true } as {
    liveSync?: boolean;
    liveSyncURL?: string;
  },
}));

vi.mock('@intlayer/config/built', () => ({
  get editor() {
    return editorConfiguration.current;
  },
}));

import {
  onServerLiveRead,
  refreshLiveState,
  resetLiveConnection,
  retainLiveConnection,
} from './liveConnection';
import {
  getLiveFlagValues,
  getLiveStateTag,
  resetLiveStore,
} from './liveStore';

class FakeEventSource {
  static instances: FakeEventSource[] = [];

  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string; lastEventId: string }) => void) | null =
    null;
  onerror: (() => void) | null = null;
  close = vi.fn();

  constructor(public url: string) {
    FakeEventSource.instances.push(this);
  }
}

const createStateResponse = (status: number, body?: unknown) => ({
  ok: status === 200,
  status,
  headers: new Headers({ ETag: '"tag-1"' }),
  json: async () => body,
});

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  resetLiveStore();
  resetLiveConnection();
  editorConfiguration.current = { liveSync: true };
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  FakeEventSource.instances = [];
});

describe('retainLiveConnection in a browser', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('EventSource', FakeEventSource);
  });

  it('opens one stream while held and applies each message', () => {
    const releaseFirst = retainLiveConnection();
    const releaseSecond = retainLiveConnection();

    expect(FakeEventSource.instances).toHaveLength(1);
    expect(FakeEventSource.instances[0]?.url).toBe('/_intlayer/events');

    FakeEventSource.instances[0]?.onmessage?.({
      data: '{"flags":{"beta":true}}',
      lastEventId: 'tag-1',
    });
    FakeEventSource.instances[0]?.onmessage?.({
      data: 'not json',
      lastEventId: 'tag-2',
    });

    expect(getLiveFlagValues()).toEqual({ beta: true });
    expect(getLiveStateTag()).toBe('tag-1');

    releaseFirst();
    releaseFirst();
    expect(FakeEventSource.instances[0]?.close).not.toHaveBeenCalled();

    releaseSecond();
    expect(FakeEventSource.instances[0]?.close).toHaveBeenCalledOnce();
  });

  it('reconnects with a growing delay, reset by a success', () => {
    vi.useFakeTimers();
    retainLiveConnection();

    FakeEventSource.instances[0]?.onerror?.();
    vi.advanceTimersByTime(2999);
    expect(FakeEventSource.instances).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.instances).toHaveLength(2);

    FakeEventSource.instances[1]?.onerror?.();
    vi.advanceTimersByTime(5999);
    expect(FakeEventSource.instances).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(FakeEventSource.instances).toHaveLength(3);

    FakeEventSource.instances[2]?.onopen?.();
    FakeEventSource.instances[2]?.onerror?.();
    vi.advanceTimersByTime(3000);
    expect(FakeEventSource.instances).toHaveLength(4);
  });

  it('opens nothing when live sync is off', () => {
    editorConfiguration.current = { liveSync: false };

    retainLiveConnection();

    expect(FakeEventSource.instances).toHaveLength(0);
  });
});

describe('retainLiveConnection without streaming (React Native)', () => {
  it('polls the state with the last ETag', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('window', {});
    vi.stubGlobal('EventSource', undefined);
    vi.stubGlobal('navigator', { product: 'ReactNative' });
    editorConfiguration.current = {
      liveSync: true,
      liveSyncURL: 'http://192.168.1.20:4000',
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        createStateResponse(200, { flags: { beta: true } })
      )
      .mockResolvedValue(createStateResponse(304));
    vi.stubGlobal('fetch', fetchMock);

    const release = retainLiveConnection();
    await vi.advanceTimersByTimeAsync(0);

    expect(fetchMock).toHaveBeenCalledWith(
      'http://192.168.1.20:4000/_intlayer/state',
      expect.objectContaining({ headers: {} })
    );
    expect(getLiveFlagValues()).toEqual({ beta: true });

    await vi.advanceTimersByTimeAsync(10_000);

    expect(fetchMock).toHaveBeenLastCalledWith(
      'http://192.168.1.20:4000/_intlayer/state',
      expect.objectContaining({ headers: { 'If-None-Match': '"tag-1"' } })
    );

    release();
    await vi.advanceTimersByTimeAsync(30_000);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('on a server', () => {
  it('polls an absolute URL at most once per second', async () => {
    editorConfiguration.current = {
      liveSync: true,
      liveSyncURL: 'http://localhost:4000',
    };
    const fetchMock = vi.fn(async () =>
      createStateResponse(200, { flags: { beta: true } })
    );
    vi.stubGlobal('fetch', fetchMock);

    onServerLiveRead();
    onServerLiveRead();
    await flushPromises();
    onServerLiveRead();

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(getLiveFlagValues()).toEqual({ beta: true });
  });

  it('never requests a relative URL', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await refreshLiveState({ force: true });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('streams the events of the URL set by intlayer live', async () => {
    vi.stubEnv('INTLAYER_LIVE_SYNC_URL', 'http://127.0.0.1:3000/');
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start: (controller) => {
        controller.enqueue(
          encoder.encode('id: tag-1\ndata: {"flags":{"beta":true}}\n\n')
        );
      },
    });
    const fetchMock = vi.fn(async () => ({ ok: true, status: 200, body }));
    vi.stubGlobal('fetch', fetchMock);

    onServerLiveRead();
    onServerLiveRead();
    await flushPromises();
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'http://127.0.0.1:3000/_intlayer/events',
      expect.objectContaining({ headers: { Accept: 'text/event-stream' } })
    );
    expect(getLiveFlagValues()).toEqual({ beta: true });
    expect(getLiveStateTag()).toBe('tag-1');
  });
});
