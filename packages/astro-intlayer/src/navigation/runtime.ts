/**
 * Runtime of the `navigation` option of the `astro-intlayer` integration:
 * called by the `<a>` elements of `.astro` files and by the localized
 * `astro:transitions/client`. Not meant to be imported by applications.
 *
 * Server side: destinations follow the locale of the request.
 */
import {
  createLocalizeAnchorHref,
  getGlobalLocale,
} from '@intlayer/core/localization';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
  localizeFunction,
} from '@intlayer/core/localization';

/** `href` of an `<a>` element, for the request locale or its `hreflang`. */
export const localizeAnchorHref = createLocalizeAnchorHref(getGlobalLocale);
