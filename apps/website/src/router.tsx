import { getQueryClient } from '@intlayer/design-system/providers';
import { playSound } from '@intlayer/design-system/utils';
import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { ErrorComponent } from '~/components/ErrorComponent';
import { NotFoundComponent } from '~/components/NotFoundComponent';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  const queryClient = getQueryClient();

  const router = createTanStackRouter({
    routeTree,
    context: {
      queryClient,
    },
    defaultPreload: 'intent',
    defaultStaleTime: Infinity,
    defaultNotFoundComponent: NotFoundComponent,
    defaultErrorComponent: ErrorComponent,
    ssr: {
      nonce: import.meta.env.VITE_CSP_NONCE,
    },
  });

  // Not on the first load, nor when only the search params or the hash change
  router.subscribe('onBeforeNavigate', ({ fromLocation, pathChanged }) => {
    if (fromLocation && pathChanged) playSound('navigate');
  });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
