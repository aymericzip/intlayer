/**
 * Runtime of the modules the `navigation` option of the Intlayer bundler
 * plugins generates: lighter than `localize()`. Not meant to be imported by
 * applications.
 */
import {
  type DestinationLocalizer,
  localizeDestination,
  localizeNavigation,
} from '@intlayer/core/localization';
import { getStoreLocale } from '../client/intlayerStore';

export {
  createDestinationLocalizer,
  createRoutePatternLocalizer,
} from '@intlayer/core/localization';

/**
 * A navigation function (`goto`), or an object of them: localized for the
 * current locale at each call.
 */
export const localizeFunction = <Target>(
  target: Target,
  localizer: DestinationLocalizer = localizeDestination
): Target => localizeNavigation(target, getStoreLocale, localizer);
