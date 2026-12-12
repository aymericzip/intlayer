import { createLocalize } from '@intlayer/core/localization';
import { getIntlayerClient } from './installIntlayer';

/**
 * Localizes the destinations of a navigation function or router object for
 * the current locale, keeping its API and its type: `router.goto('/about')`
 * navigates to `/fr/about`.
 *
 * Route patterns (`'/:locale/about'`) keep their pattern: the locale goes to
 * their `params`. Relative destinations, other sites and files are kept.
 *
 * @param target - Function or router object to localize.
 * @param options - Routing options, destination `keys`, a fixed `locale`, or
 *   a `map` rewriting the first argument for full control.
 *
 * @example
 * ```ts
 * import { Router } from '@lit-labs/router';
 * import { localize } from 'lit-intlayer/navigation';
 *
 * const router = localize(new Router(this, routes));
 *
 * router.goto('/about'); // → /fr/about
 * ```
 */
export const localize = createLocalize({
  getLocale: () => getIntlayerClient().locale,
});
