import { SITE_URL } from '../utils/siteUrl';

/** `/robots.txt`: lets every crawler in and gives the absolute sitemap URL. */
export const GET = (): Response =>
  new Response(
    `User-agent: *\nDisallow:\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
    { headers: { 'Content-Type': 'text/plain' } }
  );
