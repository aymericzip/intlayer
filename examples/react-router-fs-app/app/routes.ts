import type { RouteConfig } from '@react-router/dev/routes';
import { flatRoutes } from '@react-router/fs-routes';

/**
 * File-system routes: the file names of `app/routes/` are the URLs. The
 * optional `($locale)` segment serves English at `/` and the other locales at
 * `/fr`, `/es`, `/he-IL`…
 *
 * - `($locale)._index.tsx` → `/`, `/fr`…
 * - `($locale).server-content.tsx` → `/server-content`, `/fr/server-content`…
 * - `sitemap[.]xml.ts` → `/sitemap.xml` (`[.]` keeps the dot in the URL)
 * - `robots[.]txt.ts` → `/robots.txt`
 * - `$.tsx` → any other path: the localized 404 of the root `ErrorBoundary`
 */
const routes: RouteConfig = flatRoutes({
  // Content declarations live next to the routes, they are not routes
  ignoredRouteFiles: ['**/*.content.*'],
});

export default routes;
