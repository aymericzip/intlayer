import { defineEventHandler, setResponseHeader } from 'h3';
import { generateSitemap } from 'intlayer';
import { SITE_URL } from '../../shared/siteUrl';

/**
 * `/sitemap.xml`: one entry per locale URL, each listing every `hreflang`
 * alternate and `x-default`. Analog's built-in sitemap has no alternates, so
 * this Nitro route writes it; `vite.config.ts` pre-renders it at build time.
 */
export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'application/xml; charset=utf-8');

  return generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
    siteUrl: SITE_URL,
    entryPerLocale: true,
  });
});
