/**
 * Public origin of the site, for the absolute URLs of the SEO metadata, the
 * sitemap and robots.txt. Nuxt reads it from `runtimeConfig.public.siteUrl`,
 * which `NUXT_PUBLIC_SITE_URL` overrides; the default is the production server
 * of `bun run preview`.
 */
export const DEFAULT_SITE_URL = 'http://localhost:4202';

/** The configured origin without its trailing slash. */
export const toSiteUrl = (configuredSiteUrl: string): string =>
  configuredSiteUrl.replace(/\/$/, '');
