/**
 * Public origin of the site, from `NG_APP_SITE_URL`, else the origin of
 * `bun run preview`. Read at build time: `esbuild.plugins.ts` inlines it in
 * the app, `writeSeoFiles.ts` writes it in the sitemap.
 */
export const getSiteUrl = (): string =>
  (process.env.NG_APP_SITE_URL ?? 'http://localhost:4200').replace(/\/$/, '');
