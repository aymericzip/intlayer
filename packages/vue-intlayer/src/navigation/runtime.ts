/**
 * Runtime of the modules the `navigation` option of the Intlayer bundler
 * plugins generates: each router export is wrapped by the helper of its kind,
 * lighter than `localize()`. Not meant to be imported by applications.
 */
import {
  createLocalizeHook,
  type DestinationLocalizer,
  localizeDestination,
  setNativeTarget,
} from '@intlayer/core/localization';
import type { Component } from 'vue';
import { createLocalizedComponent } from '../client/createLocalizedComponent';
import { useLocaleGetter } from '../client/useLocaleGetter';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
  localizeFunction,
} from '@intlayer/core/localization';

/**
 * A link component (`RouterLink`) whose destination props follow the
 * current locale. A `locale` prop localizes for another one.
 */
export const localizeComponent = <Target extends Component>(
  target: Target,
  localizer: DestinationLocalizer = localizeDestination
): Target =>
  setNativeTarget(
    createLocalizedComponent(target, (attributes, getLocale) =>
      localizer(attributes, getLocale())
    ),
    target
  );

/**
 * A composable (`useRouter`) whose returned function, or navigation methods
 * (`push`, `replace`, `resolve`), localize their destination for the
 * current locale.
 */
export const localizeHook = /* @__PURE__ */ createLocalizeHook(useLocaleGetter);
