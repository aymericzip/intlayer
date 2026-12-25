import { describe, expect, it } from 'bun:test';
import { isAllowedLiveOrigin } from './liveOrigin';

const APPLICATION_URLS = ['https://example.com', 'https://example.fr'];

describe('isAllowedLiveOrigin', () => {
  it.each([
    { host: 'live.example.com' },
    { host: 'live.host.com', origin: 'https://example.com' },
    { host: 'live.host.com', origin: 'https://www.example.fr' },
    { host: 'live.host.com', origin: 'http://localhost:3000' },
    { host: 'preview.host.com', origin: 'https://preview.host.com' },
    {
      host: '127.0.0.1:3000',
      'x-forwarded-host': 'preview.host.com',
      origin: 'https://preview.host.com',
    },
  ])('accepts %o', (headers) => {
    expect(isAllowedLiveOrigin({ headers }, APPLICATION_URLS)).toBe(true);
  });

  it('refuses other websites, with or without an application URL', () => {
    const headers = { host: 'live.example.com', origin: 'https://evil.com' };

    expect(isAllowedLiveOrigin({ headers }, APPLICATION_URLS)).toBe(false);
    expect(isAllowedLiveOrigin({ headers }, [])).toBe(false);
  });
});
