/**
 * JSX runtime of `remix/component` with localized links, selected with
 * `"jsxImportSource": "remix-intlayer"` in `tsconfig.json`: the `href` of
 * `<a>` elements follows the locale of the request, so `<a href="/about">`
 * renders `/fr/about` on a French page.
 *
 * A link to another language names its locale with `hreflang`. Links with
 * `download`, other sites, relative paths (`#faq`, `../`) and files
 * (`/logo.png`) are kept.
 */
import { createLocalizeAnchorHref } from '@intlayer/core/localization';
import {
  type ElementProps,
  type ElementType,
  Fragment,
  jsx as nativeJsx,
  type RemixElement,
} from 'remix/component/jsx-runtime';
import { getRenderLocale } from './navigation/getRenderLocale';

export type {
  ElementProps,
  ElementType,
  Props,
  RemixElement,
  RemixNode,
  Renderable,
} from 'remix/component/jsx-runtime';

const localizeAnchorHref = createLocalizeAnchorHref(getRenderLocale);

/** `props` with the `href` of an `<a>` element localized. */
const localizeElementProps = (
  type: ElementType,
  props: ElementProps
): ElementProps => {
  if (
    type !== 'a' ||
    typeof props.href !== 'string' ||
    props.download !== undefined
  ) {
    return props;
  }

  const href = localizeAnchorHref(props.href, props.hreflang);

  return href === props.href ? props : { ...props, href };
};

/** Creates an element, as `remix/component`'s `jsx` does, with its link localized. */
export const jsx = (
  type: ElementType,
  props: ElementProps,
  key?: unknown
): RemixElement => nativeJsx(type, localizeElementProps(type, props), key);

export { Fragment, jsx as jsxDEV, jsx as jsxs };
