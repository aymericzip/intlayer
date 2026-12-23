import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { RoutingConfig } from '@intlayer/types/config';

const mockRouting = vi.hoisted(() => ({
  mode: 'prefix-no-default' as string,
  basePath: '/app' as string | undefined,
  rewrite: {
    '/about': { en: '/about', fr: '/a-propos' },
  } satisfies RoutingConfig['rewrite'],
}));

vi.mock('@intlayer/config/built', () => ({
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  routing: mockRouting,
}));

import {
  joinBasePath,
  normalizeBasePath,
  splitBasePath,
  stripBasePath,
} from './basePath';
import { comparePaths } from './comparePaths';
import { getLocaleFromPath } from './getLocaleFromPath';
import { getLocalizedUrl } from './getLocalizedUrl';
import { getPathWithoutLocale } from './getPathWithoutLocale';
import { getRewritePath } from './rewriteUtils';

describe('base path', () => {
  beforeEach(() => {
    mockRouting.basePath = '/app';
    mockRouting.mode = 'prefix-no-default';
  });

  it('normalizes the configured value', () => {
    expect(normalizeBasePath('app/')).toBe('/app');
    expect(normalizeBasePath('/nested/app')).toBe('/nested/app');
    expect(normalizeBasePath('/')).toBe('');
    expect(normalizeBasePath(undefined)).toBe('');
  });

  it('splits full segments only', () => {
    expect(splitBasePath('/app/fr')).toEqual({
      basePath: '/app',
      pathname: '/fr',
    });
    expect(splitBasePath('/app')).toEqual({ basePath: '/app', pathname: '/' });
    expect(splitBasePath('/application')).toEqual({
      basePath: '',
      pathname: '/application',
    });
  });

  it('leaves pathnames untouched when no base path is set', () => {
    mockRouting.basePath = undefined;
    expect(stripBasePath('/app/fr')).toBe('/app/fr');
    mockRouting.basePath = '';
    expect(stripBasePath('/app/fr')).toBe('/app/fr');
    expect(getPathWithoutLocale('/fr/contact')).toBe('/contact');
  });

  it('joins without a trailing slash at the root', () => {
    expect(joinBasePath('/app', '/')).toBe('/app');
    expect(joinBasePath('/app', '/fr')).toBe('/app/fr');
    expect(joinBasePath('', '/')).toBe('/');
  });

  it('removes the locale following the base path', () => {
    expect<string>(getPathWithoutLocale('/app/fr/contact')).toBe(
      '/app/contact'
    );
    expect<string>(getPathWithoutLocale('/app/fr')).toBe('/app');
    expect<string>(getPathWithoutLocale('https://a.com/app/fr/contact')).toBe(
      'https://a.com/app/contact'
    );
    expect<string>(getPathWithoutLocale('/fr/contact')).toBe('/contact');
  });

  it('reads the locale following the base path', () => {
    expect<string | undefined>(getLocaleFromPath('/app/fr/contact')).toBe('fr');
    expect<string | undefined>(getLocaleFromPath('/app/contact')).toBe('en');
  });

  it('compares a browser pathname with an application path', () => {
    expect(comparePaths('/app/fr/contact', '/contact')).toBe(true);
    expect(comparePaths('/app/fr', '/')).toBe(true);
    expect(comparePaths('/app/fr/contact', '/other')).toBe(false);
  });

  it('keeps a carried base path in localized URLs, never adding it', () => {
    expect<string>(getLocalizedUrl('/app/about', 'fr')).toBe(
      '/app/fr/a-propos'
    );
    expect<string>(getLocalizedUrl('/app/fr/a-propos', 'en')).toBe(
      '/app/about'
    );
    expect<string>(getLocalizedUrl('/app/fr', 'en')).toBe('/app');
    expect<string>(getLocalizedUrl('/app?q=1#top', 'fr')).toBe(
      '/app/fr?q=1#top'
    );
    expect<string>(getLocalizedUrl('https://a.com/app/contact', 'fr')).toBe(
      'https://a.com/app/fr/contact'
    );
    expect<string>(getLocalizedUrl('/contact', 'fr')).toBe('/fr/contact');
  });

  it('keeps the base path in the modes without prefix', () => {
    expect<string>(
      getLocalizedUrl('/app/about', 'fr', { mode: 'no-prefix' })
    ).toBe('/app/a-propos');
    expect<string>(getLocalizedUrl('/app', 'fr', { mode: 'no-prefix' })).toBe(
      '/app'
    );
    expect<string>(
      getLocalizedUrl('/app/about', 'fr', { mode: 'search-params' })
    ).toBe('/app/a-propos?locale=fr');
  });

  it('adds the base path to the absolute URL of another domain', () => {
    const options = { domains: { fr: 'a.fr' }, currentDomain: 'a.com' };

    expect<string>(getLocalizedUrl('/contact', 'fr', options)).toBe(
      'https://a.fr/app/contact'
    );
    expect<string>(getLocalizedUrl('/app/contact', 'fr', options)).toBe(
      'https://a.fr/app/contact'
    );
    expect<string>(
      getLocalizedUrl('/contact', 'fr', { ...options, currentDomain: 'a.fr' })
    ).toBe('/contact');
  });

  it('rewrites a pathname under the base path', () => {
    expect(getRewritePath('/app/about', 'fr', mockRouting.rewrite)).toBe(
      '/app/a-propos'
    );
    expect(
      getRewritePath('/app/a-propos', 'fr', mockRouting.rewrite)
    ).toBeUndefined();
  });
});

describe('base path tree-shaking', () => {
  it('is skipped when the build reports that none is set', async () => {
    process.env.INTLAYER_ROUTING_BASE_PATH = 'false';
    mockRouting.basePath = '/app';
    vi.resetModules();

    try {
      const module = await import('./basePath');

      expect(module.stripBasePath('/app/fr')).toBe('/app/fr');
      expect(module.splitBasePath('/app/fr')).toEqual({
        basePath: '',
        pathname: '/app/fr',
      });
    } finally {
      delete process.env.INTLAYER_ROUTING_BASE_PATH;
      vi.resetModules();
    }
  });
});
