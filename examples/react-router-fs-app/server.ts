/**
 * Production server: `node server.ts` after `react-router build`.
 *
 * `react-router-serve` would do, but its `express.static` answers `/fr` with a
 * redirect to `/fr/`, the folder of the pre-rendered `fr/index.html`. Here each
 * pre-rendered page is served at its canonical URL, and the rest (the 404 page,
 * `/server-content`) is rendered by React Router on request.
 */
import { existsSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequestHandler } from '@react-router/express';
import compression from 'compression';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import type { ServerBuild } from 'react-router';

const PORT = Number(process.env.PORT ?? 4173);
const CLIENT_DIRECTORY = resolve('build/client');
const SERVER_BUILD_URL = pathToFileURL(resolve('build/server/index.js')).href;

/** `/fr/` → `/fr`: one URL per page, the one of its canonical link. */
const removeTrailingSlash = (
  request: Request,
  response: Response,
  next: NextFunction
): void => {
  if (request.path === '/' || !request.path.endsWith('/')) return next();

  const search = request.url.slice(request.path.length);

  response.redirect(301, `${request.path.replace(/\/+$/, '')}${search}`);
};

/** `/fr` → `build/client/fr/index.html`, when the build pre-rendered it. */
const servePrerenderedPage = (
  request: Request,
  response: Response,
  next: NextFunction
): void => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();

  const pageFile = join(CLIENT_DIRECTORY, request.path, 'index.html');
  const isInClientDirectory = pageFile.startsWith(`${CLIENT_DIRECTORY}${sep}`);

  if (!isInClientDirectory || !existsSync(pageFile)) return next();

  response.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  response.sendFile(pageFile);
};

const app = express();

app.disable('x-powered-by');
app.use(compression());
// Hashed file names: their content never changes
app.use(
  '/assets',
  express.static(join(CLIENT_DIRECTORY, 'assets'), {
    immutable: true,
    maxAge: '1y',
  })
);
app.use(removeTrailingSlash);
app.use(servePrerenderedPage);
// Favicons, fonts, `.data` files, sitemap.xml and robots.txt
app.use(express.static(CLIENT_DIRECTORY, { maxAge: '1h', redirect: false }));
app.all(
  '*splat',
  createRequestHandler({
    build: () => import(SERVER_BUILD_URL) as Promise<ServerBuild>,
    mode: process.env.NODE_ENV,
  })
);

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
