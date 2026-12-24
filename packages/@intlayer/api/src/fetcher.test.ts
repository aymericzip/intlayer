import { afterEach, describe, expect, it, vi } from 'bun:test';
import { fetcher } from './fetcher';

const originalFetch = globalThis.fetch;

describe('fetcher', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('cancels the request with the signal of the caller', async () => {
    globalThis.fetch = vi.fn(
      (_url: string, { signal }: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          signal?.addEventListener('abort', () => reject(signal.reason));
        })
    ) as unknown as typeof fetch;
    const controller = new AbortController();

    const request = fetcher(
      'https://example.com',
      {},
      { signal: controller.signal },
      { method: 'GET' }
    );
    controller.abort();

    await expect(request).rejects.toHaveProperty('name', 'AbortError');
  });
});
