import { describe, expect, it } from 'bun:test';
import { isAllowedLiveOrigin } from './liveOrigin';

const AUTH = {
  applicationURL: 'https://example.com',
  otherApplicationURLs: ['https://example.cn'],
} satisfies Parameters<typeof isAllowedLiveOrigin>[1];

describe('isAllowedLiveOrigin', () => {
  it.each([
    { host: 'live.example.com' },
    { host: 'live.host.com', origin: 'https://example.com' },
    { host: 'live.host.com', origin: 'https://fr.example.com' },
    { host: 'live.host.com', origin: 'https://www.example.cn' },
    { host: 'live.host.com', origin: 'http://localhost:3000' },
    { host: 'preview.host.com', origin: 'https://preview.host.com' },
    {
      host: '127.0.0.1:3000',
      'x-forwarded-host': 'preview.host.com',
      origin: 'https://preview.host.com',
    },
  ])('accepts %o', (headers) => {
    expect(isAllowedLiveOrigin({ headers }, AUTH)).toBe(true);
  });

  it('refuses other websites, with or without an application URL', () => {
    const headers = { host: 'live.example.com', origin: 'https://evil.com' };

    expect(isAllowedLiveOrigin({ headers }, AUTH)).toBe(false);
    expect(isAllowedLiveOrigin({ headers }, {})).toBe(false);
  });
});
