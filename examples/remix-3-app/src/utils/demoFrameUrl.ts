import { getLocalizedUrl } from 'intlayer';
import { useLocale } from 'remix-intlayer';

/**
 * Localized URL of a demo fragment, such as `/fr/demos/formatting`. The
 * client entries add their state as query parameters.
 */
export const getDemoFrameUrl = (path: string): string =>
  getLocalizedUrl(path, useLocale().locale);
