import { afterEach, describe, expect, it, vi } from 'bun:test';
import packageJson from '../package.json' with { type: 'json' };
import { fetcher } from './fetcher';
import { INTLAYER_VERSION, intlayerVersionHeaders } from './intlayerVersion';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('intlayer version header', () => {
  it('announces the package version', () => {
    expect(INTLAYER_VERSION).toBe(packageJson.version);
    expect(intlayerVersionHeaders).toEqual({
      'x-intlayer-version': packageJson.version,
    });
  });

  it('is sent by the fetcher, next to the caller headers', async () => {
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ success: true }))
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await fetcher('https://api.example.com/dictionary', {
      headers: { Authorization: 'Bearer token' },
    });

    const [, requestInit] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];

    expect(requestInit.headers).toMatchObject({
      'x-intlayer-version': packageJson.version,
      Authorization: 'Bearer token',
    });
  });
});
