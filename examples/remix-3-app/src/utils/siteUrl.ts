/**
 * Public origin of the app, for the canonical, hreflang and sitemap URLs. Set
 * `SITE_URL` in production; the local server listens on 4207.
 */
export const SITE_URL = (
  process.env.SITE_URL ?? 'http://localhost:4207'
).replace(/\/$/, '');
