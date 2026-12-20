import { createLocalize } from '@intlayer/core/localization';
import { getRenderLocale } from './getRenderLocale';

/**
 * Localizes the destinations of a navigation function for the current
 * locale, keeping its API and its type: `redirect` from
 * `remix/response/redirect` in a route handler (locale of the request),
 * `navigate` from `remix/component` in the browser (locale of the page).
 *
 * Relative destinations, other sites and files are kept. Pass `{ locale }`
 * to target another locale.
 *
 * @example
 * ```ts
 * import { localize } from 'remix-intlayer/navigation';
 * import { redirect } from 'remix/response/redirect';
 *
 * const localizedRedirect = localize(redirect);
 *
 * localizedRedirect('/about'); // Location: /fr/about on a French request
 * ```
 */
export const localize = createLocalize({ getLocale: getRenderLocale });
