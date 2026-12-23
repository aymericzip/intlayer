/**
 * Public origin of the site, for the absolute URLs of the SEO metadata:
 * `VITE_SITE_URL`, else the origin of `bun run preview`. Inlined at build time
 * in the app by Vite, and in the Nitro routes by `replace` (`vite.config.ts`).
 */
export const SITE_URL: string = (
  import.meta.env.VITE_SITE_URL ?? 'http://localhost:4204'
).replace(/\/$/, '');
