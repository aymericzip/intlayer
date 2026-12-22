import type { APIRoute } from 'astro';
import { SITE_URL } from '../utils/siteUrl';

/** `robots.txt`: open to every crawler, with the absolute sitemap URL. */
export const GET: APIRoute = () =>
  new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
    {
      headers: { 'Content-Type': 'text/plain' },
    }
  );
