/** Public origin of the site, for the absolute URLs of the SEO metadata. */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? 'http://localhost:4173'
).replace(/\/$/, '');
