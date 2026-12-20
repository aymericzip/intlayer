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
import {
  createElement,
  type ElementType,
  forwardRef,
  type ReactNode,
  type Ref,
  useContext,
} from 'react';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useLocaleGetter } from '../client/useLocaleGetter';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
  localizeFunction,
} from '@intlayer/core/localization';

type Props = Record<string, unknown>;
type Render = (props: Props, ref: Ref<unknown>) => ReactNode;

const FORWARD_REF_TYPE = Symbol.for('react.forward_ref');

/**
 * Renders `Component`. `forwardRef` and function components are rendered in
 * place, adding no component to the tree; the others through `createElement`.
 */
const getRender = (Component: ElementType): Render => {
  const { $$typeof, render } = Component as {
    $$typeof?: symbol;
    render?: Render;
  };

  if ($$typeof === FORWARD_REF_TYPE && render) return render;

  if (
    typeof Component === 'function' &&
    !(Component.prototype as { isReactComponent?: unknown } | undefined)
      ?.isReactComponent
  ) {
    return (props, ref) =>
      (Component as (props: Props) => ReactNode)(
        ref ? { ...props, ref } : props
      );
  }

  return (props, ref) => createElement(Component, { ...props, ref });
};

/**
 * A link component (`Link`, `NavLink`) whose destination props follow the
 * current locale. A `locale` prop localizes for another one.
 */
export const localizeComponent = <Component extends ElementType>(
  Component: Component,
  localizer: DestinationLocalizer = localizeDestination
): Component => {
  const render = getRender(Component);
  const LocalizedComponent = forwardRef<unknown, Props>((props, ref) =>
    render(
      localizer(props, useContext(IntlayerClientContext).locale) as Props,
      ref
    )
  );

  LocalizedComponent.displayName = (
    Component as { displayName?: string }
  ).displayName;

  return setNativeTarget(LocalizedComponent as unknown as Component, Component);
};

/**
 * A hook (`useNavigate`, `useRouter`) whose returned function, or navigation
 * methods, localize their destination for the current locale.
 */
export const localizeHook = /* @__PURE__ */ createLocalizeHook(useLocaleGetter);
