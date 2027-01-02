import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import type { RoutingConfig } from '@intlayer/types/config';
import { splitBasePath } from './basePath';
import { getLocalizedUrl } from './getLocalizedUrl';
import { createProxyRouting, type ProxyRoutingAction } from './proxyRouting';

const locales = ['en', 'fr', 'zh'] as Locale[];
const defaultLocale = 'en' as Locale;

/** `en` and `fr` share a domain, `zh` has its own. */
const domains = {
  en: 'intlayer.org',
  fr: 'https://intlayer.org',
  zh: 'intlayer.zh',
} as RoutingConfig['domains'];

const rewrite = {
  '/about': { en: '/about-us', fr: '/à-propos' },
  '/docs/[slug]': { fr: '/documents/[slug]' },
} as RoutingConfig['rewrite'];

type Visitor = { storedLocale?: string; headers?: Record<string, string> };

/** Resolves a URL written as `host/path?search`. */
const createResolver = (routing: Partial<RoutingConfig> = {}) => {
  const resolveRoute = createProxyRouting({
    internationalization: { locales, defaultLocale },
    routing,
  });

  return (
    url: string,
    { storedLocale, headers = {} }: Visitor = {}
  ): ProxyRoutingAction => {
    const { host, pathname, search } = new URL(`https://${url}`);
    const requestHeaders: Record<string, string> = { host, ...headers };

    return resolveRoute({
      pathname: splitBasePath(pathname, routing.basePath ?? '').pathname,
      search,
      getHeader: (name) => requestHeaders[name],
      getStoredLocale: () => storedLocale as Locale | undefined,
    });
  };
};

/** Summarizes an action as `locale /internal` or `→ location`. */
const describeAction = (action: ProxyRoutingAction): string =>
  action.kind === 'redirect'
    ? `→ ${action.location}`
    : `${action.locale} ${action.internalPath}`;

describe('createProxyRouting', () => {
  describe('locale domains', () => {
    const resolve = createResolver({ domains });

    it('sends a locale to its own domain, without prefix', () => {
      const action = resolve('intlayer.org/zh/pricing?ref=a');

      expect(describeAction(action)).toBe(
        '→ https://intlayer.zh/pricing?ref=a'
      );
      expect(action).toMatchObject({ isPermanent: true });
    });

    it('keeps the prefix on a domain shared by several locales', () => {
      expect(describeAction(resolve('intlayer.zh/fr/pricing'))).toBe(
        '→ https://intlayer.org/fr/pricing'
      );
    });

    it('sends a detected locale to its domain in one temporary redirect', () => {
      const action = resolve('intlayer.org/pricing', { storedLocale: 'zh' });

      expect(describeAction(action)).toBe('→ https://intlayer.zh/pricing');
      expect(action).toMatchObject({ isPermanent: false });
    });

    it('lets the domain win over the visitor', () => {
      expect(
        describeAction(resolve('intlayer.zh/pricing', { storedLocale: 'fr' }))
      ).toBe('zh /zh/pricing');
    });

    it('keeps the default prefix on the domain of another locale', () => {
      const resolveOnChineseDomain = createResolver({
        domains: { zh: 'intlayer.zh' },
      });

      expect(
        describeAction(resolveOnChineseDomain('intlayer.zh/en/pricing'))
      ).toBe('en /en/pricing');
      expect(
        describeAction(resolveOnChineseDomain('intlayer.org/en/pricing'))
      ).toBe('→ /pricing');
    });

    it('resolves the domain behind a reverse proxy', () => {
      const headers = {
        host: 'localhost:3000',
        'x-forwarded-host': 'intlayer.zh, internal',
      };

      expect(describeAction(resolve('ignored/pricing', { headers }))).toBe(
        'zh /zh/pricing'
      );
    });

    it('does not let X-Forwarded-Host replace a known host', () => {
      const headers = { 'x-forwarded-host': 'intlayer.zh' };

      expect(describeAction(resolve('intlayer.org/pricing', { headers }))).toBe(
        'en /en/pricing'
      );
    });

    it('accepts a domain with a port or a trailing slash', () => {
      const resolvePort = createResolver({
        domains: { fr: 'localhost:3001', zh: 'https://intlayer.zh/' },
      });

      expect(describeAction(resolvePort('localhost:3001/pricing'))).toBe(
        'fr /fr/pricing'
      );
      expect(describeAction(resolvePort('localhost:3001/zh/pricing'))).toBe(
        '→ https://intlayer.zh/pricing'
      );
    });

    it('reads the domain in the modes without prefix', () => {
      const resolveNoPrefix = createResolver({ domains, mode: 'no-prefix' });
      const resolveSearch = createResolver({ domains, mode: 'search-params' });

      expect(describeAction(resolveNoPrefix('intlayer.zh/pricing'))).toBe(
        'zh /zh/pricing'
      );
      expect(describeAction(resolveNoPrefix('intlayer.org/zh/pricing'))).toBe(
        '→ https://intlayer.zh/pricing'
      );
      // The cookie does not follow to the other domain: the prefix does
      expect(describeAction(resolveNoPrefix('intlayer.zh/fr/pricing'))).toBe(
        '→ https://intlayer.org/fr/pricing'
      );
      expect(describeAction(resolveSearch('intlayer.zh/pricing'))).toBe(
        '→ /pricing?locale=zh'
      );
    });
  });

  describe('search-params mode', () => {
    const resolve = createResolver({ mode: 'search-params' });

    it('lets the URL win over the stored and the accepted locale', () => {
      expect(
        describeAction(
          resolve('host/pricing?locale=fr', {
            storedLocale: 'zh',
            headers: { 'accept-language': 'en' },
          })
        )
      ).toBe('fr /fr/pricing');
    });

    it('replaces an unknown locale', () => {
      expect(
        describeAction(
          resolve('host/pricing?locale=de&page=2', { storedLocale: 'fr' })
        )
      ).toBe('→ /pricing?locale=fr&page=2');
    });
  });

  describe('encoding', () => {
    const resolve = createResolver({ rewrite });

    it('serves an encoded localized path instead of redirecting to itself', () => {
      expect(describeAction(resolve('host/fr/%C3%A0-propos'))).toBe(
        'fr /fr/about'
      );
    });

    it('encodes the localized path it redirects to', () => {
      expect(describeAction(resolve('host/fr/about'))).toBe(
        '→ /fr/%C3%A0-propos'
      );
    });

    it('keeps reserved escapes as the browser sent them', () => {
      for (const segment of [
        'a%2Fb',
        '100%25',
        '%252F',
        'caf%C3%A9%3F',
        '%zz',
      ]) {
        expect(describeAction(resolve(`host/fr/${segment}`))).toBe(
          `fr /fr/${segment}`
        );
        expect(describeAction(resolve(`host/en/${segment}`))).toBe(
          `→ /${segment}`
        );
      }
    });
  });

  it('never redirects to another origin', () => {
    const paths = [
      '//evil.com',
      '//a//evil.com',
      '/%5Cevil.com',
      '/%09/evil.com',
    ];

    for (const mode of ['no-prefix', 'search-params', 'prefix-all'] as const) {
      const resolve = createProxyRouting({
        internationalization: { locales, defaultLocale },
        routing: { mode },
      });

      for (const path of paths) {
        for (const pathname of [path, `/fr${path}`, `/en${path}`]) {
          const action = resolve({
            pathname,
            search: '',
            getHeader: () => undefined,
            getStoredLocale: () => undefined,
          });

          if (action.kind === 'redirect') {
            expect(new URL(action.location, 'https://host').origin).toBe(
              'https://host'
            );
          }
        }
      }
    }
  });

  it('does not read the client locale when the URL names one', () => {
    const resolveRoute = createProxyRouting({
      internationalization: { locales, defaultLocale },
      routing: {},
    });

    expect(
      resolveRoute({
        pathname: '/fr/pricing',
        search: '',
        getHeader: () => undefined,
        getStoredLocale: () => {
          throw new Error('The stored locale must not be read');
        },
      })
    ).toMatchObject({ kind: 'serve', locale: 'fr' });
  });

  // Every combination of routing options agrees with the URLs Intlayer emits
  describe('getLocalizedUrl round trip', () => {
    const modes = [
      'prefix-no-default',
      'prefix-all',
      'no-prefix',
      'search-params',
    ] as const;
    const paths = ['/', '/pricing', '/about', '/docs/a%2Fb'];

    for (const mode of modes) {
      for (const basePath of ['', '/app']) {
        for (const routingDomains of [undefined, domains]) {
          for (const routingRewrite of [undefined, rewrite]) {
            const routing = {
              mode,
              basePath,
              domains: routingDomains,
              rewrite: routingRewrite,
            };
            const resolve = createResolver(routing);
            const title = `${mode}, base path "${basePath}", ${routingDomains ? 'domains' : 'no domain'}, ${routingRewrite ? 'rewrites' : 'no rewrite'}`;

            it(`serves the localized URLs: ${title}`, () => {
              for (const host of ['intlayer.org', 'intlayer.zh']) {
                for (const locale of locales) {
                  for (const path of paths) {
                    const localizedUrl = getLocalizedUrl(
                      `${basePath}${path}`,
                      locale,
                      {
                        ...routing,
                        // `{}` rather than `undefined`, which reads the
                        // project configuration
                        domains: routingDomains ?? {},
                        rewrite: routingRewrite ?? {},
                        locales,
                        defaultLocale,
                        currentDomain: host,
                      }
                    );
                    const url = new URL(localizedUrl, `https://${host}`);
                    const action = resolve(
                      `${url.host}${url.pathname}${url.search}`,
                      // The URL names no locale: the switcher stored it
                      mode === 'no-prefix' ? { storedLocale: locale } : {}
                    );

                    expect(`${url.href} ${describeAction(action)}`).toBe(
                      `${url.href} ${locale} /${locale}${path === '/' ? '' : path}`
                    );
                  }
                }
              }
            });

            it(`reaches a stable URL from any prefixed one: ${title}`, () => {
              for (const host of ['intlayer.org', 'intlayer.zh']) {
                for (const locale of locales) {
                  for (const path of paths) {
                    let url = new URL(
                      `https://${host}${basePath}/${locale}${path}`
                    );
                    let storedLocale: string | undefined;
                    let redirectCount = 0;
                    let action = resolve(`${url.host}${url.pathname}`);

                    while (action.kind === 'redirect' && redirectCount < 4) {
                      redirectCount++;
                      url = new URL(action.location, url);
                      storedLocale = action.persistLocale ?? storedLocale;
                      action = resolve(
                        `${url.host}${url.pathname}${url.search}`,
                        { storedLocale }
                      );
                    }

                    expect(redirectCount).toBeLessThanOrEqual(2);
                    expect(action).toMatchObject({ kind: 'serve', locale });
                  }
                }
              }
            });
          }
        }
      }
    }
  });

  describe('trailing slash', () => {
    const resolve = createResolver({ rewrite });
    const french = { storedLocale: 'fr' };

    it('matches the rewrite rules and keeps the slash', () => {
      expect(describeAction(resolve('a.com/fr/%C3%A0-propos/'))).toBe(
        'fr /fr/about/'
      );
      expect(describeAction(resolve('a.com/fr/documents/x/'))).toBe(
        'fr /fr/docs/x/'
      );
      expect(describeAction(resolve('a.com/fr/about/?a=1'))).toBe(
        '→ /fr/%C3%A0-propos/?a=1'
      );
      expect(describeAction(resolve('a.com/en/about/'))).toBe('→ /about-us/');
    });

    it('keeps a path without rule as requested', () => {
      expect(describeAction(resolve('a.com/fr/pricing/'))).toBe(
        'fr /fr/pricing/'
      );
      expect(describeAction(resolve('a.com/pricing/', french))).toBe(
        '→ /fr/pricing/'
      );
    });

    it('never adds one to the root of a locale', () => {
      expect(describeAction(resolve('a.com/', french))).toBe('→ /fr');
      expect(describeAction(resolve('a.com/fr/'))).toBe('fr /fr');
    });
  });

  it('matches domains whatever their case', () => {
    const resolve = createResolver({
      domains: { zh: 'Intlayer.ZH' } as RoutingConfig['domains'],
    });

    expect(
      describeAction(
        resolve('a.com/pricing', { headers: { host: 'INTLAYER.zh:443' } })
      )
    ).toBe('zh /zh/pricing');
  });
});
