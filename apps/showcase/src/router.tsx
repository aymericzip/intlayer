import { Loader } from '@intlayer/design-system/loader';
import { getQueryClient } from '@intlayer/design-system/providers';
import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { NotFoundComponent } from '#components/NotFoundComponent';
import { ErrorComponent } from './components/ErrorComponent';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,

    context: {
      queryClient: getQueryClient(),
    },

    scrollRestoration: true,
    defaultPreload: 'intent',
    /**
     * Route loaders read prerendered content and static project data, so their
     * result never goes stale within a session. The `defaultPreloadStaleTime:
     * 0` this replaces expired every preload the moment it landed, so hovering
     * a link fetched a loader result the click then threw away — and returning
     * to a page the router already had still flashed the pending component.
     */
    defaultStaleTime: Infinity,
    defaultErrorComponent: ErrorComponent,
    defaultNotFoundComponent: NotFoundComponent,
    defaultPendingComponent: Loader,

    // Redirect to many times
    // rewrite: {
    //   input: ({ url }) => getPathWithoutLocale(url.toString()),
    //   output: ({ url }) => {
    //     const locale = getLocaleFromStorageClient({
    //       getSessionStorage: (key) => sessionStorage.getItem(key),
    //       getLocaleStorage: (key) => localStorage.getItem(key),
    //     });
    //     return getLocalizedUrl(url.toString(), locale ?? defaultLocale);
    //   },
    // },
  });

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
