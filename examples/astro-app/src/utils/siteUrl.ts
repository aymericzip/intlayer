/**
 * Public origin of the site, for the absolute URLs of the SEO metadata and the
 * sitemap: the `site` option of `astro.config.ts`, set from `PUBLIC_SITE_URL`.
 */
export const SITE_URL: string = import.meta.env.SITE.replace(/\/$/, '');
