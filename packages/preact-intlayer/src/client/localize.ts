import {
  createLocalize,
  type Localize,
  type LocalizeTools,
} from '@intlayer/core/localization';
import { type ComponentChildren, type ComponentType, h } from 'preact';
import { useLocaleGetter } from './useLocaleGetter';

/**
 * Class components: Preact instantiates them and updates their props itself,
 * so they are rendered by a localized function component.
 */
const wrapComponent = (
  target: object,
  tools: LocalizeTools
): object | undefined => {
  const prototype = (target as { prototype?: { render?: unknown } }).prototype;

  if (typeof target !== 'function' || typeof prototype?.render !== 'function') {
    return undefined;
  }

  const LocalizedClassComponent = (props: object) =>
    h(target as ComponentType, props);

  LocalizedClassComponent.displayName =
    (target as { displayName?: string }).displayName ?? target.name;

  return tools.wrapFunction(LocalizedClassComponent);
};

/**
 * Localizes the destinations of a router component or hook for the current
 * locale, keeping its API and its types:
 *
 * - a component (`Link`): its `to` / `href` props. A `locale` prop localizes
 *   for another locale (locale switchers);
 * - a hook (`useLocation`, `useRoute`): the functions and objects it returns.
 *
 * Route patterns (`'/:locale/about'`) keep their pattern: the locale goes to
 * their `params`. Relative destinations, other sites and files are kept.
 *
 * Call the localized functions where hooks are called (render). Functions
 * called elsewhere take `localize` from `intlayer`.
 *
 * @param target - Component, hook or router object to localize.
 * @param options - Routing options, destination `keys`, a fixed `locale`, or
 *   a `map` rewriting the props / first argument for full control.
 *
 * @example
 * ```tsx
 * import { Link as RouterLink } from 'wouter-preact';
 * import { localize } from 'preact-intlayer/navigation';
 *
 * export const Link = localize(RouterLink);
 *
 * <Link href="/about" />; // href="/fr/about"
 * ```
 */
export const localize: Localize<ComponentChildren> = createLocalize({
  useLocaleGetter,
  wrapComponent,
});
