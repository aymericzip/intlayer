/**
 * Public origin of the site, for the absolute URLs of the metadata, the
 * sitemap and robots.txt. Set `VITE_SITE_URL` at build time in production:
 * the pre-rendered pages are written once, without a request to read it from.
 */
export const SITE_URL: string = (
  import.meta.env.VITE_SITE_URL ?? 'http://localhost:4173'
).replace(/\/$/, '');
