/**
 * Router presets of the `navigation` option of `intlayer()`.
 *
 * @example
 * ```ts
 * import { intlayer } from 'vite-intlayer';
 * import { tanstackRouterNavigation } from 'vite-intlayer/navigation';
 *
 * intlayer({ navigation: tanstackRouterNavigation({ prefix: '{-$locale}' }) })
 * ```
 */
export {
  astroNavigation,
  type NavigationAlias,
  type NavigationLocalizeOptions,
  type NavigationPresetOptions,
  nextNavigation,
  preactIsoNavigation,
  reactRouterNavigation,
  solidRouterNavigation,
  svelteKitNavigation,
  type TanStackRouterNavigationOptions,
  tanstackRouterNavigation,
  vueRouterNavigation,
} from '@intlayer/config/navigationAliases';
