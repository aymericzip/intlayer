// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'bun:test';

const LOCALE_COOKIE = 'INTLAYER_LOCALE';
const LOCALE_HEADER = 'x-intlayer-locale';

const configuration = {
  internationalization: {
    locales: ['en', 'fr', 'es'],
    defaultLocale: 'en',
  },
  routing: {
    mode: 'prefix-no-default',
    storage: {
      cookies: [{ name: LOCALE_COOKIE, attributes: {} }],
      headers: [{ name: LOCALE_HEADER }],
    },
  },
};

vi.mock('@intlayer/config/built', () => ({
  ...configuration,
  default: configuration,
}));

let requestHeaders: Record<string, string> = {};
let requestCookies: Record<string, string> = {};

vi.mock('next/headers.js', () => ({
  headers: async () => new Headers(requestHeaders),
  cookies: async () => ({
    get: (name: string) =>
      name in requestCookies
        ? { name, value: requestCookies[name] }
        : undefined,
  }),
}));

const { getLocale } = await import('./getLocale');

describe('getLocale', () => {
  beforeEach(() => {
    requestHeaders = {};
    requestCookies = {};
  });

  it('prefers the header the proxy sets from the URL to the locale cookie', async () => {
    requestHeaders = { [LOCALE_HEADER]: 'fr' };
    requestCookies = { [LOCALE_COOKIE]: 'es' };

    expect(await getLocale()).toBe('fr');
  });

  it('reads the cookie when the request has no locale header', async () => {
    requestCookies = { [LOCALE_COOKIE]: 'es' };

    expect(await getLocale()).toBe('es');
  });

  it('ignores a header that is not a configured locale', async () => {
    requestHeaders = { [LOCALE_HEADER]: 'xx' };
    requestCookies = { [LOCALE_COOKIE]: 'es' };

    expect(await getLocale()).toBe('es');
  });

  it('negotiates Accept-Language without stored locale', async () => {
    requestHeaders = { 'accept-language': 'fr-FR,fr;q=0.9' };

    expect(await getLocale()).toBe('fr');
  });

  it('falls back to the default locale', async () => {
    expect(await getLocale()).toBe('en');
  });
});
