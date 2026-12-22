import { describe, expect, it } from 'bun:test';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createProxyHandler } from './intlayerProxyHandler';
import { runProxyOnWebRequest } from './intlayerWebProxyHandler';

/**
 * Locales listed alphabetically: `ar` comes first, the default locale is `en`.
 * Runs the real `localeDetector` of `@intlayer/core` (no mocks).
 */
const createConfiguration = (mode: 'prefix-no-default' | 'prefix-all') =>
  ({
    internationalization: {
      locales: ['ar', 'de', 'en', 'fr'] as Locale[],
      defaultLocale: 'en' as Locale,
    },
    routing: { basePath: '', mode, storage: [] },
  }) as unknown as IntlayerConfig;

/** Outcome of a request through the Node middleware. */
type NodeOutcome = { status?: number; location?: string; url?: string };

/**
 * Sends `/` through the Node middleware (dev and preview servers), with the
 * given `Accept-Language` header, or none when `acceptLanguage` is undefined.
 */
const requestThroughNode = (
  mode: 'prefix-no-default' | 'prefix-all',
  acceptLanguage: string | undefined
): NodeOutcome => {
  const middleware = createProxyHandler({
    configuration: createConfiguration(mode),
    isDevServer: false,
  });
  const headers: Record<string, string> = { host: 'localhost:4173' };
  if (acceptLanguage !== undefined) headers['accept-language'] = acceptLanguage;

  const request = {
    url: '/',
    method: 'GET',
    headers,
    socket: { remoteAddress: '127.0.0.1' },
  } as unknown as IncomingMessage;
  const outcome: NodeOutcome = {};
  const responseHeaders: Record<string, unknown> = {};
  const response = {
    setHeader: (name: string, value: unknown) => {
      responseHeaders[name.toLowerCase()] = value;
    },
    getHeader: (name: string) => responseHeaders[name.toLowerCase()],
    writeHead: (status: number, writtenHeaders?: Record<string, string>) => {
      outcome.status = status;
      outcome.location = writtenHeaders?.Location ?? writtenHeaders?.location;
    },
    end: () => undefined,
  } as unknown as ServerResponse<IncomingMessage>;

  middleware(request, response, () => {
    outcome.url = request.url;
  });

  return outcome;
};

/**
 * Sends `/` through the Web bridge (Astro, Nitro, TanStack Start).
 */
const requestThroughWeb = (
  mode: 'prefix-no-default' | 'prefix-all',
  acceptLanguage: string | undefined
) => {
  const headers = new Headers({ host: 'localhost:4173' });
  if (acceptLanguage !== undefined)
    headers.set('accept-language', acceptLanguage);

  return runProxyOnWebRequest(
    createProxyHandler({
      configuration: createConfiguration(mode),
      isDevServer: false,
    }),
    { url: new URL('http://localhost:4173/'), headers }
  );
};

const defaultLocaleHeaders: [string, string | undefined][] = [
  ['no header', undefined],
  ['an empty header', ''],
  ['a wildcard', '*'],
  ['an unsupported language and a wildcard', 'xx, *;q=0.1'],
  ['a wildcard ranked above de', 'de;q=0.2, *;q=0.9'],
];

describe('proxy Accept-Language detection on `/`', () => {
  describe('prefix-no-default: the default locale is served unprefixed', () => {
    for (const [label, acceptLanguage] of defaultLocaleHeaders) {
      it(`serves en for ${label} (Node middleware)`, () => {
        const outcome = requestThroughNode('prefix-no-default', acceptLanguage);

        // A wrong detection shows up as a redirect to `/ar`
        expect(outcome.status).toBeUndefined();
        expect(outcome.url).toBe('/');
      });

      it(`serves en for ${label} (Web bridge)`, () => {
        const outcome = requestThroughWeb('prefix-no-default', acceptLanguage);

        expect(outcome.kind).toBe('next');
        if (outcome.kind !== 'next') return;
        expect(outcome.rewrittenPath).toBeUndefined();
      });
    }

    it('redirects to the locale ranked first by q-value', () => {
      expect(
        requestThroughNode('prefix-no-default', 'fr;q=0.4, ar;q=0.8')
      ).toMatchObject({ status: 302, location: '/ar' });

      const outcome = requestThroughWeb(
        'prefix-no-default',
        'fr;q=0.4, ar;q=0.8'
      );
      expect(outcome.kind).toBe('response');
      if (outcome.kind !== 'response') return;
      expect(outcome.response.headers.get('location')).toBe('/ar');
    });
  });

  describe('prefix-all: `/` redirects to the detected locale', () => {
    for (const [label, acceptLanguage] of defaultLocaleHeaders) {
      it(`redirects to /en for ${label}`, () => {
        expect(requestThroughNode('prefix-all', acceptLanguage)).toMatchObject({
          status: 302,
          location: '/en',
        });

        const outcome = requestThroughWeb('prefix-all', acceptLanguage);
        expect(outcome.kind).toBe('response');
        if (outcome.kind !== 'response') return;
        expect(outcome.response.headers.get('location')).toBe('/en');
      });
    }

    it('redirects to the locale ranked first by q-value', () => {
      expect(
        requestThroughNode('prefix-all', 'de;q=0.9, *;q=0.5')
      ).toMatchObject({ status: 302, location: '/de' });
    });
  });
});
