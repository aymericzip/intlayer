import { generateSitemap } from 'intlayer';
import { SITE_URL } from '../utils/siteUrl';

/**
 * `/sitemap.xml`, an API route: one entry per locale URL of the page, each
 * with all its `xhtml:link` alternates and `x-default`. Pre-rendered by the
 * build.
 */
export const GET = (): Response =>
  new Response(
    generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
      siteUrl: SITE_URL,
      entryPerLocale: true,
    }),
    { headers: { 'Content-Type': 'application/xml' } }
  );
