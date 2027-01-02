import { describe, expect, it } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import { generateSitemap, generateSitemapUrl } from './generateSitemap';

const baseOptions = {
  siteUrl: 'https://intlayer.org',
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.CHINESE],
  defaultLocale: Locales.ENGLISH,
  mode: 'prefix-no-default' as const,
};

// `zh` is alone on intlayer.cn, `en` and `fr` share intlayer.org.
const domains = {
  [Locales.ENGLISH]: 'intlayer.org',
  [Locales.FRENCH]: 'intlayer.org',
  [Locales.CHINESE]: 'intlayer.cn',
};

describe('generateSitemapUrl', () => {
  it('should prefix every alternate with the site URL when no domain is mapped', () => {
    const result = generateSitemapUrl('/about', baseOptions);

    expect(result).toContain('<loc>https://intlayer.org/about</loc>');
    expect(result).toContain(
      '<xhtml:link rel="alternate" hreflang="en" href="https://intlayer.org/about"/>'
    );
    expect(result).toContain(
      '<xhtml:link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/about"/>'
    );
  });

  it('should keep the absolute URL of a locale served from its own domain', () => {
    const result = generateSitemapUrl('/about', { ...baseOptions, domains });

    expect(result).toContain(
      '<xhtml:link rel="alternate" hreflang="zh" href="https://intlayer.cn/about"/>'
    );
    // The domain origin must not be concatenated behind the site URL
    expect(result).not.toContain('https://intlayer.orghttps://');
  });

  it('should still prefix the alternates of locales sharing the site domain', () => {
    const result = generateSitemapUrl('/about', { ...baseOptions, domains });

    expect(result).toContain(
      '<xhtml:link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/about"/>'
    );
  });

  it('should generate alternates in no-prefix mode when domains make URLs distinct', () => {
    const result = generateSitemapUrl('/about', {
      ...baseOptions,
      mode: 'no-prefix',
      domains,
    });

    expect(result).toContain(
      '<xhtml:link rel="alternate" hreflang="zh" href="https://intlayer.cn/about"/>'
    );
  });

  it('should skip alternates in no-prefix mode without domains', () => {
    const result = generateSitemapUrl('/about', {
      ...baseOptions,
      mode: 'no-prefix',
    });

    expect(result).not.toContain('xhtml:link');
  });
});

describe('generateSitemap', () => {
  it('should declare the xhtml namespace when domains produce alternates', () => {
    const result = generateSitemap([{ path: '/about' }], {
      ...baseOptions,
      mode: 'no-prefix',
      domains,
    });

    expect(result).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(result).toContain('href="https://intlayer.cn/about"');
  });
});

describe('entryPerLocale', () => {
  it('should emit one loc per locale, each carrying the full alternate set', () => {
    const result = generateSitemap([{ path: '/about' }], {
      ...baseOptions,
      entryPerLocale: true,
    });

    expect(result).toContain('<loc>https://intlayer.org/about</loc>');
    expect(result).toContain('<loc>https://intlayer.org/fr/about</loc>');
    expect(result).toContain('<loc>https://intlayer.org/zh/about</loc>');
    expect(result.match(/<url>/g)).toHaveLength(3);
    expect(
      result.match(
        /<xhtml:link rel="alternate" hreflang="x-default" href="https:\/\/intlayer\.org\/about"\/>/g
      )
    ).toHaveLength(3);
  });

  it('should repeat the entry metadata on every locale entry', () => {
    const result = generateSitemap(
      [{ path: '/about', changefreq: 'monthly', priority: 0.8 }],
      { ...baseOptions, entryPerLocale: true }
    );

    expect(result.match(/<changefreq>monthly<\/changefreq>/g)).toHaveLength(3);
    expect(result.match(/<priority>0\.8<\/priority>/g)).toHaveLength(3);
  });

  it('should not submit a locale served from its own domain', () => {
    const result = generateSitemap([{ path: '/about' }], {
      ...baseOptions,
      domains,
      entryPerLocale: true,
    });

    // `zh` lives on intlayer.cn, so it stays an alternate without its own loc
    expect(result).not.toContain('<loc>https://intlayer.cn/about</loc>');
    expect(result).toContain(
      '<xhtml:link rel="alternate" hreflang="zh" href="https://intlayer.cn/about"/>'
    );
    expect(result.match(/<url>/g)).toHaveLength(2);
  });

  it('should emit a single entry for a path pointing at a file', () => {
    const result = generateSitemap([{ path: '/llms.txt' }], {
      ...baseOptions,
      entryPerLocale: true,
    });

    expect(result.match(/<url>/g)).toHaveLength(1);
    expect(result).toContain('<loc>https://intlayer.org/llms.txt</loc>');
    expect(result).not.toContain('xhtml:link');
  });

  it('should emit a single entry when locale URLs are identical', () => {
    const result = generateSitemap([{ path: '/about' }], {
      ...baseOptions,
      mode: 'no-prefix',
      entryPerLocale: true,
    });

    expect(result.match(/<url>/g)).toHaveLength(1);
  });

  it('should declare the URL of the default locale, not one redirecting to it', () => {
    expect(
      generateSitemapUrl('/about', { ...baseOptions, mode: 'prefix-all' })
    ).toContain('<loc>https://intlayer.org/en/about</loc>');

    const result = generateSitemapUrl('/about', {
      ...baseOptions,
      rewrite: { '/about': { en: '/about-us', fr: '/a-propos' } } as never,
    });

    expect(result).toContain('<loc>https://intlayer.org/about-us</loc>');
    expect(result).toContain(
      'hreflang="x-default" href="https://intlayer.org/about-us"'
    );
  });

  it('should escape XML and accept a site URL with a trailing slash', () => {
    const result = generateSitemapUrl('/search?a=1&b=2', {
      ...baseOptions,
      siteUrl: 'https://intlayer.org/',
    });

    expect(result).toContain(
      '<loc>https://intlayer.org/search?a=1&amp;b=2</loc>'
    );
    expect(result).not.toMatch(/&(?!amp;)/);
  });

  it('should read a version or a script-like slug as a page', () => {
    for (const path of ['/blog/next.js', '/release-1.2']) {
      expect(generateSitemapUrl(path, baseOptions)).toContain('hreflang="fr"');
    }
  });
});
