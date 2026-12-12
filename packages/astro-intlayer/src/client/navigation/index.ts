import { createLocalize } from '@intlayer/core/localization';
import { getPageLocale } from './getPageLocale';

/**
 * `astro-intlayer/navigation` as loaded in the browser: localizes the
 * destinations of a navigation function for the locale of the page.
 *
 * @example
 * ```ts
 * import { navigate } from 'astro:transitions/client';
 * import { localize } from 'astro-intlayer/navigation';
 *
 * const localizedNavigate = localize(navigate);
 *
 * localizedNavigate('/about'); // → /fr/about on a French page
 * ```
 */
export const localize = createLocalize({ getLocale: getPageLocale });
