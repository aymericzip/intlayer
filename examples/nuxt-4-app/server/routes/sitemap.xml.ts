import { generateSitemap } from 'intlayer';
import { toSiteUrl } from '#shared/utils/siteUrl';

/**
 * `/sitemap.xml`: one entry per locale URL, each with all its `hreflang`
 * alternates and `x-default`. Pre-rendered at build time (`nuxt.config.ts`).
 */
export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'application/xml');

  return generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
    siteUrl: toSiteUrl(useRuntimeConfig(event).public.siteUrl),
    entryPerLocale: true,
  });
});
