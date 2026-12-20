import type { LocaleGetter } from '@intlayer/core/localization';
import { useContext } from 'solid-js';
import { IntlayerClientContext } from './IntlayerProvider';

/**
 * Getter of the current locale, for `localize` and the navigation runtime.
 * Read where destinations are read (JSX, effects), it follows locale changes.
 */
export const useLocaleGetter = (): LocaleGetter => {
  const context = useContext(IntlayerClientContext);

  return () => context?.locale?.();
};
