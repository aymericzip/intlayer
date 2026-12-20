import { createLocalize, type Localize } from '@intlayer/core/localization';
import type { TanStackLocaleRouteSegment } from '@intlayer/types/config';
import type { SolidElement } from '../solidTypes';
import { createLocalizedPropsView } from './createLocalizedPropsView';
import { useLocaleGetter } from './useLocaleGetter';

/**
 * Localizes the destinations of a router component or primitive for the
 * current locale, keeping its API and its types:
 *
 * - a component (`A`, `Link`): its `href` / `to` props, following locale
 *   changes. A `locale` prop localizes for another locale (locale switchers);
 * - a primitive (`useNavigate`): the functions and objects it returns.
 *
 * Route patterns (`'/:locale/about'`) keep their pattern: the locale goes to
 * their `params`. Relative destinations, other sites and files are kept.
 *
 * @param target - Component, primitive or router object to localize.
 * @param options - Routing options, destination `keys`, a fixed `locale`, or
 *   a `map` rewriting the props / first argument for full control.
 *
 * @example
 * ```tsx
 * import { A as RouterLink, useNavigate as useRouterNavigate } from '@solidjs/router';
 * import { localize } from 'solid-intlayer/navigation';
 *
 * export const A = localize(RouterLink);
 * export const useNavigate = localize(useRouterNavigate);
 *
 * <A href="/about" />; // href="/fr/about"
 * useNavigate()('/about'); // → /fr/about
 * ```
 */
export const localize: Localize<SolidElement, TanStackLocaleRouteSegment> =
  createLocalize({
    useLocaleGetter,
    // Solid props are getters: a lazy view keeps them tracked
    viewObject: createLocalizedPropsView,
  });
