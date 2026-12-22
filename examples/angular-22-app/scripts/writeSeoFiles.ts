/**
 * Writes `sitemap.xml` and `robots.txt` next to the pre-rendered pages, in
 * `dist/angular-22-app/browser`. Runs after `ng build`, with Node.
 *
 * It also moves the pre-rendered 404 routes to the files static hosts serve
 * with status 404: `404/index.html` → `404.html` (English, used by Netlify,
 * Vercel, GitHub Pages, Cloudflare Pages and `scripts/serve.ts`) and
 * `fr/404/index.html` → `fr/404.html` (the nearest one, used by Cloudflare
 * Pages and `scripts/serve.ts` under `/fr/`). They are `noindex` and stay out
 * of `sitemap.xml`.
 */
import { rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { generateSitemap, localeMap } from 'intlayer';
import { getSiteUrl } from './siteUrl.ts';

const browserDirectory = join(
  import.meta.dirname,
  '..',
  'dist',
  'angular-22-app',
  'browser'
);
const siteUrl = getSiteUrl();

// Every locale URL, each listing its alternates and `x-default`
const sitemap = generateSitemap(
  [{ path: '/', changefreq: 'monthly', priority: 1 }],
  { siteUrl, entryPerLocale: true }
);
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

await writeFile(join(browserDirectory, 'sitemap.xml'), sitemap);
await writeFile(join(browserDirectory, 'robots.txt'), robots);
console.info(`Wrote sitemap.xml and robots.txt for ${siteUrl}`);

// `/404` → `404.html`, `/fr/404` → `fr/404.html`
for (const urlPrefix of localeMap(({ urlPrefix }) => urlPrefix)) {
  const routeDirectory = join(browserDirectory, urlPrefix, '404');

  await rename(
    join(routeDirectory, 'index.html'),
    join(browserDirectory, urlPrefix, '404.html')
  );
  await rm(routeDirectory, { recursive: true });
}
console.info('Moved the pre-rendered 404 pages to 404.html files');
