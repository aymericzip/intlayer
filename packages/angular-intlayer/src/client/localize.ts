import { createLocalize } from '@intlayer/core/localization';
import { createIntlayerClient } from './intlayerToken';

/**
 * Localizes the destinations of a navigation function or router object for
 * the current locale, keeping its API and its type:
 * `router.navigateByUrl('/about')` and `router.navigate(['/about'])` go to
 * `/fr/about`.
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
 * import { inject } from '@angular/core';
 * import { Router } from '@angular/router';
 * import { localize } from 'angular-intlayer/navigation';
 *
 * const router = localize(inject(Router));
 *
 * router.navigateByUrl('/about'); // → /fr/about
 * router.navigate(['/about', 42]); // → /fr/about/42
 * ```
 */
export const localize = createLocalize({
  getLocale: () => createIntlayerClient().locale(),
});
