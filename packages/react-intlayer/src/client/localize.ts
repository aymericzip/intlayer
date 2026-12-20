'use client';

import {
  createLocalize,
  type Localize,
  type LocalizeTools,
} from '@intlayer/core/localization';
import type { TanStackLocaleRouteSegment } from '@intlayer/types/config';
import { createElement, type ReactNode } from 'react';
import { useLocaleGetter } from './useLocaleGetter';

const FORWARD_REF_TYPE = Symbol.for('react.forward_ref');
const MEMO_TYPE = Symbol.for('react.memo');
const LAZY_TYPE = Symbol.for('react.lazy');

type ExoticComponent = {
  $$typeof?: symbol;
  render?: (...args: never[]) => unknown;
  type?: unknown;
  _init?: (payload: unknown) => unknown;
};

/** Proxy of `target` returning `replacement()` for `key`, computed once. */
const replaceProperty = <T extends object>(
  target: T,
  key: PropertyKey,
  replacement: () => unknown
): T => {
  let value: unknown;
  let isComputed = false;

  return new Proxy(target, {
    get: (object, property) => {
      if (property !== key) return Reflect.get(object, property);

      if (!isComputed) {
        value = replacement();
        isComputed = true;
      }

      return value;
    },
  });
};

const isClassComponent = (target: object): boolean =>
  typeof target === 'function' &&
  Boolean(
    (target.prototype as { isReactComponent?: unknown } | undefined)
      ?.isReactComponent
  );

/**
 * Component types React does not call as plain functions: `forwardRef`,
 * `memo` and `lazy` objects, and class components.
 */
const wrapComponent = (
  target: object,
  tools: LocalizeTools
): object | undefined => {
  if (isClassComponent(target)) {
    const LocalizedClassComponent = (props: object) =>
      createElement(target as Parameters<typeof createElement>[0], props);

    LocalizedClassComponent.displayName =
      (target as { displayName?: string; name?: string }).displayName ??
      (target as { name?: string }).name;

    return tools.wrapFunction(LocalizedClassComponent);
  }

  const component = target as ExoticComponent;

  switch (component.$$typeof) {
    case FORWARD_REF_TYPE:
      return replaceProperty(target, 'render', () =>
        tools.wrapFunction(component.render as (...args: never[]) => unknown)
      );

    case MEMO_TYPE:
      return replaceProperty(target, 'type', () =>
        tools.localize(component.type)
      );

    case LAZY_TYPE: {
      const resolvedComponents = new WeakMap<object, unknown>();

      return replaceProperty(target, '_init', () => (payload: unknown) => {
        const resolved = component._init?.(payload) as object;

        if (!resolvedComponents.has(resolved)) {
          resolvedComponents.set(resolved, tools.localize(resolved));
        }

        return resolvedComponents.get(resolved);
      });
    }

    default:
      return undefined;
  }
};

/**
 * Localizes the destinations of a router component or hook for the current
 * locale, keeping its API and its types:
 *
 * - a component (`Link`, `NavLink`): its `to` / `href` props. A `locale` prop
 *   localizes for another locale (locale switchers);
 * - a hook (`useNavigate`, `useRouter`): the functions and objects it returns.
 *
 * Route patterns (`'/{-$locale}/about'`) keep their pattern: the locale goes
 * to their `params`. Relative destinations, other sites and files are kept.
 *
 * Call the localized functions where hooks are called (render). Functions
 * called elsewhere (loaders, server actions) take `localize` from `intlayer`.
 *
 * @param target - Component, hook or router object to localize.
 * @param options - Routing options, destination `keys`, a fixed `locale`, or
 *   a `map` rewriting each value for full control.
 *
 * @example
 * ```tsx
 * import { Link as RouterLink, useNavigate as useRouterNavigate } from '@tanstack/react-router';
 * import { localize } from 'react-intlayer/navigation';
 *
 * export const Link = localize(RouterLink);
 * export const useNavigate = localize(useRouterNavigate);
 *
 * <Link to="/{-$locale}/about" />; // href="/fr/about"
 * <Link to="/{-$locale}/about" locale="en" />; // href="/about"
 * useNavigate()({ to: '/{-$locale}/about' }); // → /fr/about
 * ```
 */
export const localize: Localize<ReactNode, TanStackLocaleRouteSegment> =
  createLocalize({
    useLocaleGetter,
    wrapComponent,
  });
