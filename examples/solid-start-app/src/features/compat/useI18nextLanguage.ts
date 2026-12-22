import i18next from '@intlayer/i18next';
import type { LocalesValues } from 'intlayer';
import { useLocale } from 'solid-intlayer';
import { type Accessor, createEffect } from 'solid-js';

/**
 * The Intlayer locale, for the `lng` option of i18next calls. In the browser,
 * the shared instance follows it too (`i18next.language`, `dir()`) through
 * `changeLanguage()`. The calls pass `lng` rather than reading the shared
 * language: the server renders every locale with the same instance.
 */
export const useI18nextLanguage = (): Accessor<LocalesValues> => {
  const { locale } = useLocale();

  createEffect(() => {
    const language = locale();
    if (i18next.language !== language) void i18next.changeLanguage(language);
  });

  return locale;
};
