// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import type { I18nConfig } from 'next-i18next';
import { normalizeConfig as upstreamNormalizeConfig } from 'next-i18next';
import { createProxy as upstreamCreateProxy } from 'next-i18next/proxy';
import { NextRequest, type NextResponse } from 'next/server';
import { normalizeConfig } from '../config';
import { createMiddleware, createProxy } from './index';

const pathnames = {
  '/contact': { de: '/kontakt', en: '/contact' },
  '/blog/[slug]': { de: '/artikel/[slug]' },
  '/docs/[...path]': { de: '/hilfe/[...path]' },
};

const CONFIGS: I18nConfig[] = [
  { supportedLngs: ['en', 'de'], fallbackLng: 'en' },
  { supportedLngs: ['en', 'de'], fallbackLng: 'en', pathnames },
  {
    supportedLngs: ['en', 'de'],
    fallbackLng: 'en',
    pathnames,
    hideDefaultLocale: true,
  },
  {
    supportedLngs: ['en', 'de'],
    fallbackLng: 'en',
    pathnames,
    localeInPath: 'internal',
  },
  { supportedLngs: ['en', 'de'], fallbackLng: 'en', localeInPath: false },
  {
    supportedLngs: ['en-US', 'de'],
    fallbackLng: 'en-US',
    nonExplicitSupportedLngs: true,
    basePath: '/app/',
    persistCookie: false,
  },
  {
    supportedLngs: ['en', 'de'],
    fallbackLng: 'en',
    cookieName: 'lang',
    headerName: 'x-lang',
    cookieOptions: { secure: true, domain: 'example.com' },
    ignoredPaths: ['/internal'],
  },
];

const REQUESTS: { path: string; headers?: Record<string, string> }[] = [
  { path: '/' },
  { path: '/de' },
  { path: '/de/kontakt' },
  { path: '/de/contact' },
  { path: '/en/contact' },
  { path: '/en' },
  { path: '/contact' },
  { path: '/kontakt' },
  { path: '/de/artikel/hello' },
  { path: '/de/hilfe/a/b' },
  { path: '/EN-gb/contact' },
  { path: '/en-GB' },
  { path: '/it-jobs' },
  { path: '/api/users' },
  { path: '/internal/page' },
  { path: '/favicon.ico' },
  { path: '/robots.txt' },
  { path: '/app' },
  { path: '/app/de/contact' },
  { path: '/app/en/contact' },
  { path: '/outside' },
  { path: '/', headers: { 'accept-language': 'de-DE,de;q=0.9,en;q=0.5' } },
  { path: '/', headers: { 'accept-language': 'fr;q=0.9, en;q=0' } },
  { path: '/', headers: { cookie: 'i18next=de' } },
  { path: '/', headers: { cookie: 'lang=de; i18next=en' } },
  { path: '/contact', headers: { cookie: 'i18next=DE' } },
  { path: '/en/contact', headers: { cookie: 'i18next=de' } },
  {
    path: '/en/contact',
    headers: { referer: 'https://example.com/de/kontakt' },
  },
  { path: '/en/contact', headers: { referer: 'not a url' } },
  { path: '/de', headers: { 'x-i18next-rewritten': '1' } },
];

/** Status and every header of a proxy response, in a comparable form. */
const describeResponse = (response: NextResponse) => ({
  status: response.status,
  headers: [...response.headers.entries()].sort(([first], [second]) =>
    first.localeCompare(second)
  ),
});

const createRequest = (
  path: string,
  headers: Record<string, string> = {}
): NextRequest => new NextRequest(`https://example.com${path}`, { headers });

describe('createProxy', () => {
  describe.each(CONFIGS)('with configuration %j', (config) => {
    const upstreamProxy = upstreamCreateProxy(config);
    const compatProxy = createProxy(config);

    it.each(REQUESTS)('handles $path $headers like upstream', (request) => {
      expect(
        describeResponse(
          compatProxy(createRequest(request.path, request.headers))
        )
      ).toEqual(
        describeResponse(
          upstreamProxy(createRequest(request.path, request.headers))
        )
      );
    });
  });

  it('rejects invalid pathnames like upstream', () => {
    const invalidPathnames = [
      [{ '/contact': { de: 'kontakt' } }, 'is relative'],
      [{ '/blog/[slug]': { de: '/artikel/[id]' } }, 'different parameters'],
      [
        { '/docs/[[...path]]': { de: '/hilfe/[[...path]]' } },
        'optional catch-all',
      ],
    ] as const;

    for (const [pathnames, diagnostic] of invalidPathnames) {
      const config = {
        supportedLngs: ['en', 'de'],
        fallbackLng: 'en',
        pathnames,
      };
      expect(() => upstreamCreateProxy(config)).toThrow();
      expect(() => createProxy(config)).toThrow(diagnostic);
    }
  });

  it('ignores a referer outside of the base path', async () => {
    const config: I18nConfig = {
      supportedLngs: ['en', 'de'],
      fallbackLng: 'en',
      basePath: '/app',
    };
    const getCookie = async (referer: string) => {
      const request = new NextRequest('https://example.com/app/en', {
        headers: { referer },
      });
      const response = await createProxy(config)(request);
      return (response as NextResponse).cookies.get('i18next')?.value;
    };

    expect(await getCookie('https://example.com/app/de')).toBe('de');
    expect(await getCookie('https://example.com/de')).toBeUndefined();
  });

  it('exposes createMiddleware as an alias', () => {
    expect(createMiddleware).toBe(createProxy);
  });
});

describe('normalizeConfig', () => {
  it.each<I18nConfig>([
    ...CONFIGS,
    {} as I18nConfig,
    {
      i18n: { locales: ['default', 'en', 'fr'], defaultLocale: 'fr' },
    } as I18nConfig,
  ])('normalizes %j like upstream', (config) => {
    expect(normalizeConfig(config)).toEqual(upstreamNormalizeConfig(config));
  });

  it('throws like upstream without any language', () => {
    const config = { supportedLngs: [] } as unknown as I18nConfig;
    expect(() => normalizeConfig(config)).toThrow('no language configured');
    expect(() => upstreamNormalizeConfig(config)).toThrow();
  });
});
