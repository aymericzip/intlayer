import { describe, expect, it } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import { extractParams, getRewriteRules } from './rewriteMatch';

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
});
