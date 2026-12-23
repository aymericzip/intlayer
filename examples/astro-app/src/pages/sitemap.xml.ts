import type { APIRoute } from 'astro';
import { generateSitemap } from 'intlayer';
import { SITE_URL } from '../utils/siteUrl';

/**
 * `sitemap.xml`, written to `dist` at build time: one entry per locale URL,
 * each with its `hreflang` alternates and `x-default`.
 */
export const GET: APIRoute = () =>
  new Response(
    generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
      siteUrl: SITE_URL,
      entryPerLocale: true,
    }),
    { headers: { 'Content-Type': 'application/xml' } }
  );
