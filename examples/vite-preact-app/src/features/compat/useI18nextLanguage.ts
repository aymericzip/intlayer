import i18next from '@intlayer/i18next';
import type { LocalesValues } from 'intlayer';
import { useLocale } from 'preact-intlayer';
import { useEffect } from 'preact/hooks';

/**
 * The Intlayer locale, for the `lng` option of i18next calls. In the browser,
 * the shared instance follows it too (`i18next.language`, `dir()`) through
 * `changeLanguage()`. The calls pass `lng` rather than reading the shared
 * language: the pre-render renders every locale with the same instance.
 */
export const useI18nextLanguage = (): LocalesValues => {
  const { locale } = useLocale();

  useEffect(() => {
    if (i18next.language !== locale) void i18next.changeLanguage(locale);
  }, [locale]);

  return locale;
};
