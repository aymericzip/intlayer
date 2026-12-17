import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createFlagRefresh,
  FLAG_REFRESH_INTERVAL_MS,
} from './refreshFlagValues';

/** Lets the pending promise callbacks run. */
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * `fetch` answering `body` as JSON.
 *
 * @param body - Parsed response body.
 * @param ok - Whether the response is successful.
 */
const createFetch = (body: unknown, ok = true) =>
  vi.fn(async () => ({ ok, json: async () => body }) as Response);

describe('createFlagRefresh', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('requests the values of the live server and passes them on', async () => {
    const fetchFunction = createFetch({ beta: true });
    const onValues = vi.fn();

    createFlagRefresh('http://localhost:4000/', onValues, { fetchFunction })();
    await flushPromises();

    expect(fetchFunction).toHaveBeenCalledWith(
      'http://localhost:4000/flags',
      expect.objectContaining({ cache: 'no-store' })
    );
    expect(onValues).toHaveBeenCalledWith({ beta: true });
  });

  it('sends at most one request per interval', async () => {
    const fetchFunction = createFetch({ beta: true });
    const refresh = createFlagRefresh('http://localhost:4000', vi.fn(), {
      fetchFunction,
    });

    refresh();
    refresh();
    await flushPromises();
    refresh();

    expect(fetchFunction).toHaveBeenCalledOnce();

    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + FLAG_REFRESH_INTERVAL_MS);
    refresh();

    expect(fetchFunction).toHaveBeenCalledTimes(2);
  });

  it('keeps the current values on failures and unexpected bodies', async () => {
    const onValues = vi.fn();

    createFlagRefresh('http://localhost:4000', onValues, {
      fetchFunction: vi.fn(async () => {
        throw new Error('ECONNREFUSED');
      }),
    })();
    createFlagRefresh('http://localhost:4000', onValues, {
      fetchFunction: createFetch({ beta: true }, false),
    })();
    createFlagRefresh('http://localhost:4000', onValues, {
      fetchFunction: createFetch([true]),
    })();
    await flushPromises();

    expect(onValues).not.toHaveBeenCalled();
  });
});
