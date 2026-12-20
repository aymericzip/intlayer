import { createLocalize, type Localize } from '@intlayer/core/localization';
import type { Component } from 'vue';
import { createLocalizedComponent } from './createLocalizedComponent';
import { useLocaleGetter } from './useLocaleGetter';

/** Whether `target` is a component options object (`RouterLink`, an SFC). */
const isComponentObject = (target: object): boolean =>
  typeof target === 'object' &&
  ['setup', 'render', 'template', '__asyncLoader', 'props'].some(
    (key) => key in target
  );

/**
 * Localizes the destinations of a router component or composable for the
 * current locale, keeping its API and its type:
 *
 * - a component (`RouterLink`, `NuxtLink`): its `to` / `href`, following
 *   locale changes. A `locale` attribute localizes for another locale;
 * - a composable (`useRouter`, `useLink`): the functions and objects it
 *   returns (`router.push('/about')`).
 *
 * Route patterns (`'/:locale/about'`) keep their pattern: the locale goes to
 * their `params`. Relative destinations, other sites and files are kept.
 *
 * @param target - Component, composable or router object to localize.
 * @param options - Routing options, destination `keys`, a fixed `locale`, or
 *   a `map` rewriting the attributes / first argument for full control.
 *
 * @example
 * ```ts
 * import { RouterLink, useRouter } from 'vue-router';
 * import { localize } from 'vue-intlayer/navigation';
 *
 * export const LocalizedLink = localize(RouterLink);
 * export const useLocalizedRouter = localize(useRouter);
 *
 * useLocalizedRouter().push('/about'); // → /fr/about
 * ```
 */
export const localize: Localize = createLocalize({
  useLocaleGetter,
  wrapComponent: (target, tools) =>
    isComponentObject(target)
      ? createLocalizedComponent(target as Component, tools.localizeValue)
      : undefined,
});
