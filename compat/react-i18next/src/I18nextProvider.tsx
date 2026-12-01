'use client';

import type {
  I18nextProvider as _I18nextProvider,
  I18nextProviderProps,
} from 'react-i18next';
import { IntlayerProvider } from 'react-intlayer';
import { setI18n } from './globalI18n';

/**
 * Drop-in for react-i18next's `I18nextProvider`.
 *
 * The `i18n` prop is registered like `initReactI18next` does: the hooks below
 * follow its language (`lng`, `changeLanguage()`) and options (`defaultNS`,
 * `fallbackNS`). Translations still come from the compiled Intlayer
 * dictionaries, not from the instance's resources.
 */
export const I18nextProvider: typeof _I18nextProvider = ({
  children,
  i18n,
}: I18nextProviderProps) => {
  // During render, so the hooks below read it on their first render
  if (i18n) setI18n(i18n);

  return <IntlayerProvider>{children}</IntlayerProvider>;
};
