import { defineEventHandler, setResponseHeader } from 'h3';
import { SITE_URL } from '../../shared/siteUrl';

/** `/robots.txt`: open to every crawler, with the absolute sitemap URL. */
export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8');

  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
});
