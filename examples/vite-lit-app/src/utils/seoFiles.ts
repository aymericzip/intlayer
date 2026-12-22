import { generateSitemap } from 'intlayer';
import { SITE_URL } from './siteUrl';

/** `sitemap.xml`: every locale URL, each listing its alternates. */
export const getSitemap = (): string =>
  generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
    siteUrl: SITE_URL,
    entryPerLocale: true,
  });

/** `robots.txt`: allows every crawler and points to the sitemap. */
export const getRobots = (): string =>
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
