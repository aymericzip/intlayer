/**
 * Runtime of the modules the `navigation` option generates, in React Server
 * Components (`react-server` condition): destinations follow the locale of
 * the request being rendered. Not meant to be imported by applications.
 */
import {
  type DestinationLocalizer,
  type LocaleGetter,
  localizeDestination,
  localizeNavigation,
  setNativeTarget,
} from '@intlayer/core/localization';
import { createElement, type ElementType } from 'react';
import { resolveAmbientLocale } from '../../server/ambientLocale';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
} from '@intlayer/core/localization';

const getLocale: LocaleGetter = () => resolveAmbientLocale();

/** A component (a client reference) rendered with its destination props localized. */
export const localizeComponent = <Component extends ElementType>(
  Component: Component,
  localizer: DestinationLocalizer = localizeDestination
): Component =>
  setNativeTarget(
    ((props: Record<string, unknown>) =>
      createElement(
        Component as ElementType,
        localizer(props, getLocale()) as Record<string, unknown>
      )) as unknown as Component,
    Component
  );

/** Hooks never run in Server Components: kept as they are. */
export const localizeHook = <Hook>(useHook: Hook): Hook => useHook;

/** A navigation function (`redirect`), or an object of them. */
export const localizeFunction = <Target>(
  target: Target,
  localizer: DestinationLocalizer = localizeDestination
): Target => localizeNavigation(target, getLocale, localizer);
