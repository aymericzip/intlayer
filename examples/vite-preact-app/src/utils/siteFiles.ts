import { generateSitemap } from 'intlayer';
import { SITE_URL } from './siteUrl';

/** `sitemap.xml`: one entry per locale URL, each with all its alternates. */
export const getSitemap = (): string =>
  generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
    siteUrl: SITE_URL,
    entryPerLocale: true,
  });

/** `robots.txt`: open to every crawler, with the absolute sitemap URL. */
export const getRobots = (): string =>
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
