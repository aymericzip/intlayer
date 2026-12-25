import { afterAll, beforeAll, describe, expect, it, vi } from 'bun:test';
import { retryManager } from './retryManager';

vi.mock('./logger', () => ({ logger: vi.fn() }));

describe('retryManager', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeAll(() => {
    // Silence expected error logs from retries during tests
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterAll(() => {
    errorSpy.mockRestore();
  });

  it('should retry until the wrapped function succeeds', async () => {
    const fn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('first fail'))
      .mockResolvedValueOnce('success');

    const wrapped = retryManager(fn, { delay: 0 });

    const result = await wrapped();

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(2); // 1 failure + 1 success
  });

  it('should throw after exceeding the maximum number of retries', async () => {
    const fn = vi
      .fn<() => Promise<void>>()
      .mockRejectedValue(new Error('always fail'));

    const onError = vi.fn();
    const maxRetry = 2;

    const wrapped = retryManager(fn, { maxRetry, delay: 0, onError });

    await expect(wrapped()).rejects.toThrow('always fail');

    // Attempt count = maxRetry + 1 (first attempt + retries)
    expect(fn).toHaveBeenCalledTimes(maxRetry + 1);
    expect(onError).toHaveBeenCalledTimes(maxRetry);
  });

  it('should compute the delay from the error', async () => {
    const error = new Error('first fail');
    const fn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce('success');
    const delay = vi.fn(() => 30);
    const startTime = performance.now();

    expect(await retryManager(fn, { delay })()).toBe('success');
    expect(delay).toHaveBeenCalledWith(error);
    expect(performance.now() - startTime).toBeGreaterThanOrEqual(25);
  });
});
