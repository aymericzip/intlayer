import {
  getGlobalLocale,
  type LocaleGetter,
} from '@intlayer/core/localization';
import { getCurrentInstance, inject } from 'vue';
import { INTLAYER_SYMBOL, type IntlayerProvider } from './installIntlayer';

/**
 * Getter of the current locale, for `localize` and the navigation runtime:
 * the provided locale inside `setup` and render, the global locale elsewhere
 * (event handlers outside a component).
 */
export const useLocaleGetter = (): LocaleGetter => {
  const intlayer = getCurrentInstance()
    ? inject<IntlayerProvider | undefined>(INTLAYER_SYMBOL, undefined)
    : undefined;

  return intlayer ? () => intlayer.locale.value : getGlobalLocale;
};
