import { SITE_URL } from '../utils/siteUrl';

/** Resource route of `/robots.txt`, pre-rendered: every page, and the sitemap. */
export const loader = () =>
  new Response(
    [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
