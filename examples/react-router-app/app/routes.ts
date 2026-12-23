import { type RouteConfig, route } from '@react-router/dev/routes';

/**
 * `/` serves English, `/fr`, `/es`, `/he-IL`… the other locales. Any other
 * path hits the `*` splat route, whose 404 is rendered by the root
 * `ErrorBoundary` in the locale of the URL.
 */
const routes: RouteConfig = [
  route('/:locale?', 'routes/showcase.tsx'),
  route('/:locale?/server-content', 'routes/server-content.tsx'),
  route('/sitemap.xml', 'routes/sitemap.ts'),
  route('/robots.txt', 'routes/robots.ts'),
  route('*', 'routes/not-found.tsx'),
];

export default routes;
