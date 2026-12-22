import type { MetadataRoute } from 'next';
import { SITE_URL } from '../utils/siteUrl';

/** Allows every crawler and points to the sitemap. */
const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: '*', allow: '/' },
  sitemap: `${SITE_URL}/sitemap.xml`,
});

export default robots;
