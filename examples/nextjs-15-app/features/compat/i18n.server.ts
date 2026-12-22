import { createServerI18next } from '@intlayer/next-i18next/server';
import { defaultLocale, locales } from 'intlayer';

/**
 * next-i18next server setup of the App Router. The locales are the Intlayer
 * ones; the messages come from the dictionaries, not from `/public/locales`.
 */
export const { getT } = createServerI18next({
  supportedLngs: [...locales],
  fallbackLng: defaultLocale,
  defaultNS: 'compat-demo-i18next',
  localeParamName: 'locale',
});
