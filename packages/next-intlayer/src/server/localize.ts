import {
  createLocalize,
  type Localize,
  type LocalizeTools,
} from '@intlayer/core/localization';
import { createElement, type ElementType, type ReactNode } from 'react';
import { resolveAmbientLocale } from './ambientLocale';

const CLIENT_REFERENCE_TYPE = Symbol.for('react.client.reference');

/**
 * A client component imported by a Server Component (`next/link`) is a
 * reference React serializes, never calls: it is rendered by a server
 * component passing it localized props.
 */
const wrapComponent = (
  target: object,
  tools: LocalizeTools
): object | undefined => {
  if ((target as { $$typeof?: symbol }).$$typeof !== CLIENT_REFERENCE_TYPE) {
    return undefined;
  }

  const LocalizedClientComponent = (props: object) =>
    createElement(target as ElementType, props);

  return tools.wrapFunction(LocalizedClientComponent);
};

/**
 * Localizes the destination of a server navigation function, or the props of
 * a client component (`next/link`) rendered from a Server Component, for the
 * locale of the request being rendered, keeping its API and its type.
 *
 * Reads the locale like the server hooks do, so call the localized function
 * while rendering (Server Components). In Server Actions and Route Handlers,
 * pass it: `localize(redirect, { locale: await getLocale() })`.
 *
 * @param target - Function to localize (`redirect`, `permanentRedirect`).
 * @param options - Routing options, destination `keys`, a fixed `locale`, or
 *   a `map` rewriting the first argument for full control.
 *
 * @example
 * ```ts
 * import { redirect as nextRedirect } from 'next/navigation';
 * import { localize } from 'next-intlayer/navigation';
 *
 * export const redirect = localize(nextRedirect);
 *
 * redirect('/login'); // → /fr/login
 * ```
 */
export const localize: Localize<ReactNode> = createLocalize({
  // Locale of the request being rendered: server context, then request
  getLocale: () => resolveAmbientLocale(),
  wrapComponent,
});
