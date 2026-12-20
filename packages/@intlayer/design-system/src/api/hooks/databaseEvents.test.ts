import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { QueryClient } from '@tanstack/react-query';
import {
  isDatabaseEventsConnected,
  subscribeDatabaseEvents,
} from './databaseEvents';

/** `EventSource` driven by the test. */
class FakeEventSource {
  static instances: FakeEventSource[] = [];
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((message: { data: string }) => void) | null = null;
  isClosed = false;

  constructor(
    readonly url: string,
    readonly init: { withCredentials: boolean }
  ) {
    FakeEventSource.instances.push(this);
  }

  close() {
    this.isClosed = true;
  }
}

const scope = ['database', 'project-1', null] as const;

const job = {
  id: 'job-1',
  type: 'translate',
  table: 'post',
  status: 'running',
  processed: 2,
  total: 4,
  failures: [],
  createdAt: '',
  updatedAt: '',
};

beforeEach(() => {
  FakeEventSource.instances = [];
  vi.stubGlobal('EventSource', FakeEventSource);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('subscribeDatabaseEvents', () => {
  it('shares one stream and closes it with the last subscriber', () => {
    const queryClient = new QueryClient();
    const subscription = {
      url: '/events',
      scope,
      queryClient,
      onChange: vi.fn(),
    };
    const unsubscribeFirst = subscribeDatabaseEvents(subscription);
    const unsubscribeSecond = subscribeDatabaseEvents(subscription);

    expect(FakeEventSource.instances).toHaveLength(1);
    expect(FakeEventSource.instances[0]?.init.withCredentials).toBe(true);

    FakeEventSource.instances[0]?.onopen?.();
    expect(isDatabaseEventsConnected(scope)).toBe(true);
    expect(subscription.onChange).toHaveBeenCalled();

    unsubscribeFirst();
    expect(FakeEventSource.instances[0]?.isClosed).toBe(false);
    unsubscribeSecond();
    expect(FakeEventSource.instances[0]?.isClosed).toBe(true);
  });

  it('writes a job event in the cache and refreshes the records of its table', () => {
    const queryClient = new QueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

    queryClient.setQueryData([...scope, 'job', 'job-1'], {
      success: true,
      data: { job: { ...job, processed: 0 } },
    });

    const unsubscribe = subscribeDatabaseEvents({
      url: '/events',
      scope,
      queryClient,
      onChange: () => undefined,
    });

    FakeEventSource.instances[0]?.onmessage?.({
      data: JSON.stringify({ type: 'job', job }),
    });

    expect(
      queryClient.getQueryData<{ data: { job: typeof job } }>([
        ...scope,
        'job',
        'job-1',
      ])?.data.job.processed
    ).toBe(2);

    vi.advanceTimersByTime(2_000);

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: [...scope, 'table', 'post'],
    });
    unsubscribe();
  });
});
