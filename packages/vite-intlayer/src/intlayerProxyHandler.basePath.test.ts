import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig, RoutingConfig } from '@intlayer/types/config';
import { createProxyHandler } from './intlayerProxyHandler';
import { runProxyOnWebRequest } from './intlayerWebProxyHandler';

/**
 * Sends a request through the proxy of an application served under `/app`.
 * Returns the redirect location, or the path handed to the framework.
 */
const send = (path: string, routing: Partial<RoutingConfig> = {}): string => {
  const outcome = runProxyOnWebRequest(
    createProxyHandler({
      configuration: {
        internationalization: {
          locales: ['en', 'fr'] as Locale[],
          defaultLocale: 'en' as Locale,
        },
        routing: {
          basePath: '/app',
          mode: 'prefix-no-default',
          storage: {},
          ...routing,
        },
      } as unknown as IntlayerConfig,
      isDevServer: false,
    }),
    {
      url: new URL(`http://localhost${path}`),
      headers: new Headers({
        host: 'localhost',
        'accept-language': path.includes('detect') ? 'fr' : 'en',
      }),
    }
  );

  return outcome.kind === 'response'
    ? `redirect ${outcome.response.headers.get('location')}`
    : (outcome.rewrittenPath ?? path);
};

describe('proxy under a base path', () => {
  it('serves URLs carrying the base path in place', () => {
    expect(send('/app/fr/contact')).toBe('/app/fr/contact');
    expect(send('/app/contact?q=1')).toBe('/app/contact?q=1');
    expect(send('/app/fr')).toBe('/app/fr');
  });

  it('keeps the trailing slash of the application root', () => {
    expect(send('/app')).toBe('/app');
    expect(send('/app/')).toBe('/app/');
  });

  it('redirects under the base path', () => {
    expect(send('/app/detect')).toBe('redirect /app/fr/detect');
    expect(send('/app/en/contact')).toBe('redirect /app/contact');
    expect(send('/app/contact', { mode: 'prefix-all' })).toBe(
      'redirect /app/en/contact'
    );
  });

  it('handles the modes without prefix', () => {
    expect(send('/app/contact', { mode: 'no-prefix' })).toBe('/app/en/contact');
    expect(send('/app/fr/contact', { mode: 'no-prefix' })).toBe(
      'redirect /app/contact'
    );
    expect(send('/app/contact', { mode: 'search-params' })).toBe(
      'redirect /app/contact?locale=en'
    );
    expect(send('/app/contact?locale=en', { mode: 'search-params' })).toBe(
      '/app/en/contact?locale=en'
    );
  });

  it('serves static files and dev endpoints untouched', () => {
    expect(send('/app/fr/logo.png')).toBe('/app/logo.png');
    expect(send('/app/@vite/client')).toBe('/app/@vite/client');
  });

  it('keeps the base path when redirecting to the domain of a locale', () => {
    expect(send('/app/fr/contact', { domains: { fr: 'a.fr' } })).toBe(
      'redirect https://a.fr/app/contact'
    );
  });

  it('rewrites without the base path when a server already removed it', () => {
    expect(send('/contact', { mode: 'no-prefix' })).toBe('/en/contact');
    expect(send('/detect')).toBe('redirect /app/fr/detect');
  });

  it('accepts a base path without leading slash', () => {
    expect(send('/app/detect', { basePath: 'app/' })).toBe(
      'redirect /app/fr/detect'
    );
  });

  it('keeps reserved escapes as the browser sent them', () => {
    expect(send('/app/fr/a%2Fb')).toBe('/app/fr/a%2Fb');
    expect(send('/app/en/100%25')).toBe('redirect /app/100%25');
    expect(send('/app/fr/a%2Fb/logo.png')).toBe('/app/a%2Fb/logo.png');
  });

  it('hides the prefix of a default-locale pretty URL', () => {
    const rewrite = { '/about': { en: '/about-us', fr: '/a-propos' } };

    expect(send('/app/en/about-us', { rewrite })).toBe(
      'redirect /app/about-us'
    );
    expect(send('/app/about-us', { rewrite })).toBe('/app/about');
    // Single-page applications declare the localized path as a route
    expect(send('/app/fr/a-propos', { rewrite })).toBe('/app/fr/a-propos');
  });

  it('changes nothing when no base path is set', () => {
    expect(send('/detect', { basePath: undefined })).toBe(
      'redirect /fr/detect'
    );
    expect(send('/contact', { basePath: '', mode: 'no-prefix' })).toBe(
      '/en/contact'
    );
  });
});
