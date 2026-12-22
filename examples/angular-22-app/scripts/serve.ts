/**
 * Serves the pre-rendered build, `dist/angular-22-app/browser`, as a static
 * host with clean URLs would: `/fr` reads `fr/index.html`. A missing URL gets
 * the nearest `404.html` with status 404, as on Cloudflare Pages: `/fr/nope`
 * reads `fr/404.html`, `/nope` reads `404.html`.
 *
 * `node scripts/serve.ts --port 4009`
 */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: { port: { type: 'string', default: '4200' } },
});

const rootDirectory = join(
  import.meta.dirname,
  '..',
  'dist',
  'angular-22-app',
  'browser'
);

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

/** File of a URL path: the file itself, or the `index.html` of its folder. */
const findFile = async (pathname: string): Promise<string | undefined> => {
  // `normalize` drops `..` segments, so the path stays in the build folder
  const filePath = join(rootDirectory, normalize(decodeURIComponent(pathname)));

  for (const candidate of [filePath, join(filePath, 'index.html')]) {
    const fileStats = await stat(candidate).catch(() => undefined);

    if (fileStats?.isFile()) return candidate;
  }

  return undefined;
};

/**
 * Localized 404 page of a URL path: the `404.html` of its folder or of the
 * closest parent, up to the root one.
 */
const findNotFoundPage = async (
  pathname: string
): Promise<string | undefined> => {
  const segments = normalize(decodeURIComponent(pathname))
    .split('/')
    .filter(Boolean);

  for (let depth = segments.length; depth >= 0; depth -= 1) {
    const candidate = join(
      rootDirectory,
      ...segments.slice(0, depth),
      '404.html'
    );
    const fileStats = await stat(candidate).catch(() => undefined);

    if (fileStats?.isFile()) return candidate;
  }

  return undefined;
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const filePath = await findFile(pathname);

  if (!filePath) {
    const notFoundPage = await findNotFoundPage(pathname);

    if (!notFoundPage) {
      response.writeHead(404, { 'content-type': 'text/plain' });
      response.end('Not found');

      return;
    }

    response.writeHead(404, { 'content-type': CONTENT_TYPES['.html'] });
    createReadStream(notFoundPage).pipe(response);

    return;
  }

  response.writeHead(200, {
    'content-type':
      CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream',
  });
  createReadStream(filePath).pipe(response);
}).listen(Number(values.port), () => {
  console.info(`Serving the build on http://localhost:${values.port}`);
});
