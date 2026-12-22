/**
 * Writes one pre-rendered HTML page per locale into `dist`, so crawlers and AI
 * agents read every section, tab and code block without running JavaScript.
 * Each page gets its localized `<head>` (title, description, canonical,
 * hreflang alternates, Open Graph), and `dist` gets `sitemap.xml` and
 * `robots.txt`.
 *
 * It also writes the 404 page: `dist/404.html` in the default locale, served
 * with status 404 by Netlify, Vercel, GitHub Pages and Cloudflare Pages, and
 * `dist/<locale>/404.html` for the others, which Cloudflare Pages serves for
 * the missing URLs under `/<locale>/`. They are `noindex` and stay out of
 * `sitemap.xml`.
 *
 * Runs after `vite build` (the client, in `dist`) and
 * `vite build --ssr src/entry-server.ts` (the renderer, in `dist-ssr`).
 * Run it with Node: its ICU formats dates and lists like Chrome, so the
 * `Intl` output of the HTML matches the hydration render.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** The exports of `src/entry-server.ts`, typed here: it imports `.vue` files. */
type EntryServer = {
  prerenderedRoutes: { url: string; locale: string }[];
  notFoundRoutes: { url: string; locale: string }[];
  renderPage: (
    url: string,
    locale: string
  ) => Promise<{ html: string; head: string; lang: string; dir: string }>;
  getSitemap: () => string;
  getRobots: () => string;
};

const projectDirectory = join(import.meta.dirname, '..');
const clientDirectory = join(projectDirectory, 'dist');
const serverDirectory = join(projectDirectory, 'dist-ssr');

const ROOT_ELEMENT = '<div id="root"></div>';
const HTML_TAG_PATTERN = /<html[^>]*>/;
const HEADING_PATTERN = /<h1[\s>]/;
const TITLE_PATTERN = /<title>[^<]*<\/title>/;

const {
  getRobots,
  getSitemap,
  notFoundRoutes,
  prerenderedRoutes,
  renderPage,
}: EntryServer = await import(
  pathToFileURL(join(serverDirectory, 'entry-server.js')).href
);
const template = await readFile(join(clientDirectory, 'index.html'), 'utf8');

if (!template.includes(ROOT_ELEMENT)) {
  throw new Error(`dist/index.html has no ${ROOT_ELEMENT} to fill`);
}
// The static `<title>` is replaced by the localized head, never kept next to it
if (!TITLE_PATTERN.test(template)) {
  throw new Error('dist/index.html has no <title> to replace');
}

/**
 * Renders the page at `url` into the template. The root records the URL it
 * was rendered for: `main.ts` hydrates it only at that URL.
 */
const renderDocument = async (url: string, locale: string): Promise<string> => {
  const { html, head, lang, dir } = await renderPage(url, locale);

  // An empty render (no matched route, a failed setup) must fail the build
  if (!HEADING_PATTERN.test(html)) {
    throw new Error(`The page of ${url} was rendered without its <h1>`);
  }

  return template
    .replace(HTML_TAG_PATTERN, `<html lang="${lang}" dir="${dir}">`)
    .replace(TITLE_PATTERN, () => head)
    .replace(
      ROOT_ELEMENT,
      () => `<div id="root" data-prerendered-path="${url}">${html}</div>`
    );
};

for (const { url, locale } of prerenderedRoutes) {
  const page = await renderDocument(url, locale);
  const pageDirectory = join(clientDirectory, url);

  await mkdir(pageDirectory, { recursive: true });
  await writeFile(join(pageDirectory, 'index.html'), page);

  // `/fr` is served from `fr.html` by vite preview and by static hosts with
  // clean URLs; `fr/index.html` covers `/fr/`
  if (url !== '/') await writeFile(join(clientDirectory, `${url}.html`), page);

  console.info(`Pre-rendered ${url} (${Math.round(page.length / 1024)} kB)`);
}

// `/404` → `404.html`, `/fr/404` → `fr/404.html`
for (const { url, locale } of notFoundRoutes) {
  await writeFile(
    join(clientDirectory, `${url}.html`),
    await renderDocument(url, locale)
  );
}
console.info(`Pre-rendered ${notFoundRoutes.length} 404 pages`);

await writeFile(join(clientDirectory, 'sitemap.xml'), getSitemap());
await writeFile(join(clientDirectory, 'robots.txt'), getRobots());
console.info('Wrote sitemap.xml and robots.txt');

// The renderer is only needed at build time
await rm(serverDirectory, { recursive: true, force: true });
