/**
 * `astro-intlayer/navigation/runtime` as loaded in the browser: the localized
 * `astro:transitions/client` follows the locale of the page. Not meant to be
 * imported by applications.
 */
import {
  type DestinationLocalizer,
  localizeDestination,
  localizeNavigation,
} from '@intlayer/core/localization';
import { getPageLocale } from './getPageLocale';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
} from '@intlayer/core/localization';

/**
 * A navigation function (`navigate`), or an object of them: localized for
 * the locale of the page at each call.
 */
export const localizeFunction = <Target>(
  target: Target,
  localizer: DestinationLocalizer = localizeDestination
): Target => localizeNavigation(target, getPageLocale, localizer);
