import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  createKeyedRevalidatedMemo,
  createRevalidatedMemo,
} from './createRevalidatedMemo';

const REVALIDATION_INTERVAL_MS = 1000;
const FAILURE_RETRY_INTERVAL_MS = 100;

describe('createRevalidatedMemo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('serves the memoized value until the interval elapses', async () => {
    const fetchValue = vi.fn(async () => 'value');
    const getValue = createRevalidatedMemo(
      fetchValue,
      REVALIDATION_INTERVAL_MS
    );

    expect(await getValue()).toBe('value');
    expect(await getValue()).toBe('value');
    expect(fetchValue).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(REVALIDATION_INTERVAL_MS);

    await getValue();
    expect(fetchValue).toHaveBeenCalledTimes(2);
  });

  it('shares one upstream call between concurrent callers', async () => {
    const fetchValue = vi.fn(async () => 42);
    const getValue = createRevalidatedMemo(
      fetchValue,
      REVALIDATION_INTERVAL_MS
    );

    const results = await Promise.all([getValue(), getValue(), getValue()]);

    expect(results).toEqual([42, 42, 42]);
    expect(fetchValue).toHaveBeenCalledTimes(1);
  });

  it('serves a failure until the retry interval elapses, then retries', async () => {
    const fetchValue = vi
      .fn<() => Promise<string | null>>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce('recovered');
    const getValue = createRevalidatedMemo(
      fetchValue,
      REVALIDATION_INTERVAL_MS,
      FAILURE_RETRY_INTERVAL_MS
    );

    expect(await getValue()).toBeNull();
    expect(await getValue()).toBeNull();
    expect(fetchValue).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(FAILURE_RETRY_INTERVAL_MS);

    expect(await getValue()).toBe('recovered');
    expect(fetchValue).toHaveBeenCalledTimes(2);
  });

  it('serves a rejection until the retry interval elapses', async () => {
    const fetchValue = vi
      .fn<() => Promise<string | null>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce('recovered');
    const getValue = createRevalidatedMemo(
      fetchValue,
      REVALIDATION_INTERVAL_MS,
      FAILURE_RETRY_INTERVAL_MS
    );

    await expect(getValue()).rejects.toThrow('offline');
    await expect(getValue()).rejects.toThrow('offline');
    expect(fetchValue).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(FAILURE_RETRY_INTERVAL_MS);

    expect(await getValue()).toBe('recovered');
  });
});

describe('createRevalidatedMemo while prerendering', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv('TSS_PRERENDERING', 'true');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('calls the upstream once for the whole build, even after a failure', async () => {
    const fetchValue = vi
      .fn<() => Promise<string | null>>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce('recovered');
    const getValue = createRevalidatedMemo(
      fetchValue,
      REVALIDATION_INTERVAL_MS,
      FAILURE_RETRY_INTERVAL_MS
    );

    expect(await getValue()).toBeNull();

    vi.advanceTimersByTime(REVALIDATION_INTERVAL_MS * 10);

    expect(await getValue()).toBeNull();
    expect(fetchValue).toHaveBeenCalledTimes(1);
  });
});

describe('createKeyedRevalidatedMemo', () => {
  it('memoizes each key separately', async () => {
    const fetchValue = vi.fn(async (key: string) => key.toUpperCase());
    const getValue = createKeyedRevalidatedMemo(fetchValue, {
      revalidationIntervalMs: REVALIDATION_INTERVAL_MS,
    });

    expect(await getValue('a')).toBe('A');
    expect(await getValue('b')).toBe('B');
    expect(await getValue('a')).toBe('A');
    expect(fetchValue).toHaveBeenCalledTimes(2);
  });

  it('evicts the oldest key past the size limit', async () => {
    const fetchValue = vi.fn(async (key: string) => key);
    const getValue = createKeyedRevalidatedMemo(fetchValue, {
      revalidationIntervalMs: REVALIDATION_INTERVAL_MS,
      maxEntries: 2,
    });

    await getValue('a');
    await getValue('b');
    await getValue('c');
    await getValue('b');
    expect(fetchValue).toHaveBeenCalledTimes(3);

    await getValue('a');
    expect(fetchValue).toHaveBeenCalledTimes(4);
  });
});
