import { generateSitemap } from 'intlayer';
import { SITE_URL } from '../utils/siteUrl';

/**
 * Resource route of `/sitemap.xml`, pre-rendered at build time: one entry per
 * localized URL, each with its `hreflang` alternates and `x-default`.
 */
export const loader = () =>
  new Response(
    generateSitemap(
      [
        { path: '/', changefreq: 'monthly', priority: 1 },
        { path: '/server-content', changefreq: 'yearly', priority: 0.3 },
      ],
      { siteUrl: SITE_URL, entryPerLocale: true }
    ),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
