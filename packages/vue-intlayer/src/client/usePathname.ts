import {
  getPathWithoutLocale,
  stripBasePath,
} from '@intlayer/core/localization';
import {
  type ComputedRef,
  computed,
  getCurrentInstance,
  onMounted,
  onUnmounted,
  type Ref,
  ref,
} from 'vue';

/** The part of a vue-router `Router` read here (no import of vue-router). */
type RouterLike = {
  currentRoute: Readonly<Ref<{ path: string }>>;
  options?: { history?: { base?: string } };
};

/**
 * Returns the router of the app when vue-router is installed (it sets
 * `$router` on the global properties).
 */
const getAppRouter = (
  instance: ReturnType<typeof getCurrentInstance>
): RouterLike | undefined => {
  const router = instance?.appContext.config.globalProperties.$router as
    | Partial<RouterLike>
    | undefined;

  return router?.currentRoute ? (router as RouterLike) : undefined;
};

/**
 * Document pathname of a route: the history base (`/app` of
 * `createWebHistory('/app')`) followed by the route path. A hash history base
 * (`/#`) is not part of the route, which lives in the hash.
 */
const getRouterPathname = (router: RouterLike): string => {
  const base = router.options?.history?.base ?? '';
  const documentBase = base.includes('#') ? '' : base.replace(/\/$/, '');

  return `${documentBase}${router.currentRoute.value.path}`;
};

/**
 * Vue composable that returns the current pathname with the
 * `routing.basePath` and the locale segment removed.
 *
 * With vue-router (Nuxt included), follows the current route: the same path
 * on the server and in the browser, so hydration matches. Without a router,
 * reacts to browser back/forward navigation via the `popstate` event, and is
 * an empty string on the server and, in a component, until mounted.
 *
 * @returns A computed ref containing the current pathname without the base path nor the locale prefix.
 *
 * @example
 * ```vue
 * <script setup>
 * import { usePathname } from 'vue-intlayer';
 *
 * const pathname = usePathname();
 * </script>
 *
 * <template>
 *   <a :class="{ active: pathname === '/dashboard' }" href="/dashboard">
 *     Dashboard
 *   </a>
 * </template>
 * ```
 */
export const usePathname = (): ComputedRef<string> => {
  const instance = getCurrentInstance();
  const router = getAppRouter(instance);

  if (router) {
    return computed(() =>
      getPathWithoutLocale(stripBasePath(getRouterPathname(router)))
    );
  }

  // The server cannot read the browser URL: a component hydrates with its
  // value, then reads the URL once mounted
  const rawPathname = ref<string>(
    !instance && typeof window !== 'undefined' ? window.location.pathname : ''
  );

  const handleLocationChange = (): void => {
    rawPathname.value = window.location.pathname;
  };

  if (instance) {
    onMounted(() => {
      handleLocationChange();
      window.addEventListener('popstate', handleLocationChange);
    });

    onUnmounted(() => {
      window.removeEventListener('popstate', handleLocationChange);
    });
  }

  return computed(() => getPathWithoutLocale(stripBasePath(rawPathname.value)));
};
