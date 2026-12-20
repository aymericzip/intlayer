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
import { type ComponentType, h } from 'preact';
import { useContext } from 'preact/hooks';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useLocaleGetter } from '../client/useLocaleGetter';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
  localizeFunction,
} from '@intlayer/core/localization';

type Props = Record<string, unknown>;

/**
 * A link component whose destination props follow the current locale. A
 * `locale` prop localizes for another one.
 */
export const localizeComponent = <Component extends ComponentType<never>>(
  Component: Component,
  localizer: DestinationLocalizer = localizeDestination
): Component => {
  const LocalizedComponent = (props: Props) =>
    h(
      Component as unknown as ComponentType<Props>,
      localizer(props, useContext(IntlayerClientContext).locale) as Props
    );

  return setNativeTarget(LocalizedComponent as unknown as Component, Component);
};

/**
 * A hook (`useLocation`) whose returned function, or navigation methods
 * (`route`), localize their destination for the current locale.
 */
export const localizeHook = /* @__PURE__ */ createLocalizeHook(useLocaleGetter);
