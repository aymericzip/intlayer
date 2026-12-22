import { createRouter } from '@tanstack/react-router';
import { NotFoundComponent } from './components/NotFoundComponent';
import { routeTree } from './routeTree.gen';

/** One router per request on the server, one for the visit in the browser. */
export const getRouter = () =>
  createRouter({
    routeTree,
    scrollRestoration: true,
    defaultNotFoundComponent: NotFoundComponent,
  });

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
