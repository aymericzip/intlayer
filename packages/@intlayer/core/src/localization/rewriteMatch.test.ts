import { describe, expect, it } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import { extractParams, fillPath, getRewriteRules } from './rewriteMatch';

describe('getRewriteRules', () => {
  it('should normalize legacy rewrite format', () => {
    const rules = getRewriteRules({
      '/products': {
        [Locales.ENGLISH]: '/products',
        [Locales.FRENCH]: '/produits',
      },
      '/products/[id]': {
        [Locales.ENGLISH]: '/products/[id]',
        [Locales.FRENCH]: '/produits/[id]',
      },
    });

    expect(rules?.rules[0]).toEqual({
      canonical: '/products',
      localized: {
        en: '/products',
        fr: '/produits',
      },
    });
    expect(rules?.rules[1]?.canonical).toBe('/products/:id');
  });
});

describe('extractParams', () => {
  it('stays correct when the same pattern is matched repeatedly', () => {
    const pattern = '/docs/:slug*';

    expect(extractParams('/docs/a/b', pattern)).toEqual(['a/b']);
    expect(extractParams('/docs/c', pattern)).toEqual(['c']);
    expect(extractParams('/blog/c', pattern)).toBeNull();
  });

  it('should match the path of an optional parameter without its slash', () => {
    expect(extractParams('/docs', '/docs/:path*')).not.toBeNull();
    expect(extractParams('/docs/a/b', '/docs/:path*')).toEqual(['a/b']);
    expect(extractParams('/docs', '/docs/:page?')).not.toBeNull();
  });

  it('should match a parameter in the first segment', () => {
    expect(extractParams('/a/edit', '/:slug/edit')).toEqual(['a']);
    expect(extractParams('/', '/')).toEqual([]);
  });

  it('should reject a path sharing only the literal part', () => {
    expect(extractParams('/docsearch', '/docs/:path*')).toBeNull();
    expect(extractParams('/other', '/docs/:path*')).toBeNull();
  });

  it('should read everything but the parameters literally', () => {
    expect(extractParams('/sitemap.html', '/sitemap.html')).toEqual([]);
    expect(extractParams('/sitemapXhtml', '/sitemap.html')).toBeNull();
    expect(extractParams('/a(b)', '/a(b)')).toEqual([]);
  });

  it('should ignore the trailing slash of a pattern', () => {
    expect(extractParams('/about', '/about/')).toEqual([]);
  });
});

describe('fillPath', () => {
  it('should fill parameters by name when a locale orders them differently', () => {
    expect(
      fillPath('/b/:id/:category', ['shoes', '1'], '/s/:category/:id')
    ).toBe('/b/1/shoes');
  });

  it('should fill parameters by position when their names differ', () => {
    expect(fillPath('/b/:x/:y', ['shoes', '1'], '/s/:category/:id')).toBe(
      '/b/shoes/1'
    );
  });
});

describe('getRewriteRules, legacy format', () => {
  it('should convert every bracket syntax', () => {
    const rules = getRewriteRules({
      'a/[...path]': { fr: '/b/[...path]' },
      '/c/[[...path]]': { fr: '/d/[[...path]]' },
      '/e/[[page]]': { fr: '/f/[[page]]' },
    } as never);

    expect(rules?.rules).toEqual([
      { canonical: '/a/:path+', localized: { fr: '/b/:path+' } },
      { canonical: '/c/:path*', localized: { fr: '/d/:path*' } },
      { canonical: '/e/:page?', localized: { fr: '/f/:page?' } },
    ] as never);
  });

  it('should skip a locale without pattern, and normalize once', () => {
    const rewrite = { '/about': { en: undefined, fr: '/a-propos' } } as never;

    expect(getRewriteRules(rewrite)?.rules[0]?.localized).toEqual({
      fr: '/a-propos',
    } as never);
    expect(getRewriteRules(rewrite)).toBe(getRewriteRules(rewrite));
  });
});
