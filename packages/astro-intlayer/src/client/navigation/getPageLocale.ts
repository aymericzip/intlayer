import { getExplicitUrlLocale } from '@intlayer/core/localization';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { getIntlayerClient } from 'vanilla-intlayer';

/**
 * Locale of the page in the browser: the one its URL carries, as the
 * middleware reads it (the client store is not told about `<ClientRouter />`
 * navigations), else the client store's.
 */
export const getPageLocale = (): LocalesValues =>
  getExplicitUrlLocale(window.location.href) ?? getIntlayerClient().locale;
