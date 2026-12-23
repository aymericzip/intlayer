import { afterEach, describe, expect, it, vi } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import type { RoutingOptions } from './getPrefix';
import { localizeHref } from './localizeHref';

const prefixNoDefault: RoutingOptions = {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: 'prefix-no-default',
  currentDomain: 'example.com',
};

describe('localizeHref', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('application paths', () => {
    it('prefixes a non-default locale', () => {
      expect(localizeHref('/about', Locales.FRENCH, prefixNoDefault)).toBe(
        '/fr/about'
      );
    });

    it('keeps the default locale unprefixed', () => {
      expect(localizeHref('/about', Locales.ENGLISH, prefixNoDefault)).toBe(
        '/about'
      );
    });

    it('localizes the root', () => {
      expect(localizeHref('/', Locales.FRENCH, prefixNoDefault)).toBe('/fr');
    });

    it('keeps the query and the hash', () => {
      expect(
        localizeHref('/about?page=2#team', Locales.FRENCH, prefixNoDefault)
      ).toBe('/fr/about?page=2#team');
    });

    it('re-localizes a path that already carries a locale', () => {
      expect(localizeHref('/fr/about', Locales.ENGLISH, prefixNoDefault)).toBe(
        '/about'
      );
      expect(localizeHref('/fr/about', Locales.FRENCH, prefixNoDefault)).toBe(
        '/fr/about'
      );
    });

    it('applies the rewrite rules', () => {
      expect(
        localizeHref('/about', Locales.FRENCH, {
          ...prefixNoDefault,
          rewrite: { '/about': { en: '/about', fr: '/a-propos' } },
        })
      ).toBe('/fr/a-propos');
    });

    it('adds the locale parameter in search-params mode', () => {
      expect(
        localizeHref('/about', Locales.FRENCH, {
          ...prefixNoDefault,
          mode: 'search-params',
        })
      ).toBe('/about?locale=fr');
    });

    it('localizes an absolute URL of the current domain', () => {
      expect(
        localizeHref(
          'https://example.com/about',
          Locales.FRENCH,
          prefixNoDefault
        )
      ).toBe('https://example.com/fr/about');
    });

    it('reads the current domain from the browser', () => {
      vi.stubGlobal('window', { location: { hostname: 'example.com' } });

      expect(
        localizeHref('https://example.com/about', Locales.FRENCH, {
          ...prefixNoDefault,
          currentDomain: undefined,
        })
      ).toBe('https://example.com/fr/about');
    });

    it('targets the domain of a locale served on its own domain', () => {
      expect(
        localizeHref('/about', Locales.FRENCH, {
          ...prefixNoDefault,
          domains: { fr: 'example.fr' },
        })
      ).toBe('https://example.fr/about');
    });
  });

  describe('destinations left unchanged', () => {
    it.each([
      ['an empty string', ''],
      ['the current route', '.'],
      ['the parent route', '..'],
      ['a relative child', './team'],
      ['a relative parent child', '../team'],
      ['a bare segment', 'team'],
      ['a hash', '#faq'],
      ['a query', '?page=2'],
      ['another site', 'https://github.com/aymericzip/intlayer'],
      ['a protocol-relative URL', '//cdn.example.com/script.js'],
      ['a mailto link', 'mailto:hello@example.com'],
      ['a tel link', 'tel:+33123456789'],
      ['an image', '/logo.png'],
      ['a sitemap', '/sitemap.xml'],
      ['a file with a query', '/document.pdf?download=1'],
    ])('keeps %s', (_label, href) => {
      expect(localizeHref(href, Locales.FRENCH, prefixNoDefault)).toBe(href);
    });

    it('keeps an absolute URL when the current domain is unknown', () => {
      expect(
        localizeHref('https://example.com/about', Locales.FRENCH, {
          ...prefixNoDefault,
          currentDomain: undefined,
        })
      ).toBe('https://example.com/about');
    });

    it('localizes a slug ending like a script', () => {
      expect(
        localizeHref('/blog/next.js', Locales.FRENCH, prefixNoDefault)
      ).toBe('/fr/blog/next.js');
    });

    it.each([undefined, null])('returns %s as is', (href) => {
      expect(localizeHref(href, Locales.FRENCH, prefixNoDefault)).toBe(href);
    });
  });

  describe('object destinations', () => {
    it('localizes `pathname` and keeps the other fields', () => {
      expect(
        localizeHref(
          { pathname: '/about', hash: '#team', state: { from: 'nav' } },
          Locales.FRENCH,
          prefixNoDefault
        )
      ).toEqual({
        pathname: '/fr/about',
        hash: '#team',
        state: { from: 'nav' },
      });
    });

    it('localizes `path` (Vue Router)', () => {
      expect(
        localizeHref({ path: '/about' }, Locales.FRENCH, prefixNoDefault)
      ).toEqual({ path: '/fr/about' });
    });

    it('returns the same object when nothing changes', () => {
      const href = { pathname: '/about' };

      expect(localizeHref(href, Locales.ENGLISH, prefixNoDefault)).toBe(href);
    });

    it('keeps a named destination without a path', () => {
      const href = { name: 'about' } as { name: string; pathname?: string };

      expect(localizeHref(href, Locales.FRENCH, prefixNoDefault)).toBe(href);
    });

    it('keeps the origin of a cross-domain destination', () => {
      expect(
        localizeHref({ pathname: '/about' }, Locales.FRENCH, {
          ...prefixNoDefault,
          domains: { fr: 'example.fr' },
        })
      ).toEqual({ pathname: 'https://example.fr/about' });
    });

    describe('search-params mode', () => {
      const searchParams: RoutingOptions = {
        ...prefixNoDefault,
        mode: 'search-params',
      };

      it('merges the locale into a `query` object (Next.js)', () => {
        expect<unknown>(
          localizeHref(
            { pathname: '/about', query: { page: '2' } },
            Locales.FRENCH,
            searchParams
          )
        ).toEqual({ pathname: '/about', query: { page: '2', locale: 'fr' } });
      });

      it('merges the locale into a `search` string (React Router)', () => {
        expect(
          localizeHref(
            { pathname: '/about', search: '?page=2' },
            Locales.FRENCH,
            searchParams
          )
        ).toEqual({ pathname: '/about', search: '?page=2&locale=fr' });
      });

      it('merges the locale into a `search` object (TanStack Router)', () => {
        expect<unknown>(
          localizeHref(
            { pathname: '/about', search: { page: 2 } },
            Locales.FRENCH,
            searchParams
          )
        ).toEqual({ pathname: '/about', search: { page: 2, locale: 'fr' } });
      });

      it('adds a `search` field when there is none', () => {
        expect<unknown>(
          localizeHref({ pathname: '/about' }, Locales.FRENCH, searchParams)
        ).toEqual({ pathname: '/about', search: '?locale=fr' });
      });
    });
  });
});
