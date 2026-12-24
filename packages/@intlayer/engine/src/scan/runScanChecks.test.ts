import { afterEach, describe, expect, it, vi } from 'bun:test';
import { runScanChecks } from './runScanChecks';
import type { ScanEvent } from './types';

const originalFetch = globalThis.fetch;

describe('runScanChecks', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('stops at the pending request once aborted', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn(
      (_url: string, { signal }: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          signal?.addEventListener('abort', () => reject(signal.reason));
          queueMicrotask(() => controller.abort());
        })
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const events: ScanEvent[] = [];

    await expect(
      runScanChecks(
        {
          targetUrl: 'https://example.com/',
          html: '<html lang="en"><body></body></html>',
          chunks: [],
          totalPageSize: 0,
        },
        (event) => events.push(event),
        {
          userAgent: 'test',
          timeoutMs: 60_000,
          signal: controller.signal,
        }
      )
    ).rejects.toHaveProperty('name', 'AbortError');

    // robots.txt only: the sitemaps are never requested.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
