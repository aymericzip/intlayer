/**
 * Public origin of the site, for the absolute URLs of the SEO metadata and the
 * sitemap. Set `VITE_SITE_URL` at build time; defaults to `vite preview`.
 */
export const SITE_URL: string = (
  import.meta.env.VITE_SITE_URL ?? 'http://localhost:4173'
).replace(/\/$/, '');
