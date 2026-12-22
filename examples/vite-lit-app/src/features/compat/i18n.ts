import i18next from '@intlayer/i18next';

/** Namespace of the demo: the key of `compatDemoI18next.content.ts`. */
export const COMPAT_NAMESPACE = 'compat-demo-i18next';

/**
 * Standard i18next setup, without `resources` nor backend: the messages come
 * from the dictionaries Intlayer builds out of the `.content.ts` files. The
 * page escapes every text it renders, so i18next does not escape them first.
 */
void i18next.init({
  ns: [COMPAT_NAMESPACE],
  defaultNS: COMPAT_NAMESPACE,
  interpolation: { escapeValue: false },
});

/**
 * Moves i18next to the locale of the page, as an app does from its language
 * switcher. The demo calls it before each read, so the pre-render of each
 * locale and every locale switch read the messages of that locale.
 */
export const followLocale = (locale: string): void => {
  if (i18next.language !== locale) void i18next.changeLanguage(locale);
};

export default i18next;
