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
import { createLocalizedPropsView } from '../client/createLocalizedPropsView';
import { useLocaleGetter } from '../client/useLocaleGetter';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
  localizeFunction,
} from '@intlayer/core/localization';

type Props = Record<string, unknown>;

/**
 * A link component (`A`, `Link`) whose destination props follow the current
 * locale. A `locale` prop localizes for another one. Props are read through a
 * lazy view, so they stay reactive.
 */
export const localizeComponent = <Component extends (props: never) => unknown>(
  Component: Component,
  localizer: DestinationLocalizer = localizeDestination
): Component => {
  const LocalizedComponent = (props: Props) => {
    const getLocale = useLocaleGetter();

    return (Component as unknown as (props: Props) => unknown)(
      createLocalizedPropsView(
        props,
        localizer.keys,
        (object) => localizer(object, getLocale()) as Props
      )
    );
  };

  return setNativeTarget(LocalizedComponent as unknown as Component, Component);
};

/**
 * A hook (`useNavigate`) whose returned function, or navigation methods,
 * localize their destination for the current locale at each call.
 */
export const localizeHook = /* @__PURE__ */ createLocalizeHook(useLocaleGetter);
