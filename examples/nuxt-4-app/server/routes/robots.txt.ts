import { toSiteUrl } from '#shared/utils/siteUrl';

/** `/robots.txt`: open to every crawler, with the absolute sitemap URL. */
export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8');

  const siteUrl = toSiteUrl(useRuntimeConfig(event).public.siteUrl);

  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
});
