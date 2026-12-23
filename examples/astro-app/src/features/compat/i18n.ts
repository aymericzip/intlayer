import i18next from '@intlayer/i18next';

/** Namespace of the demo: the key of `compatDemoI18next.content.ts`. */
export const COMPAT_NAMESPACE = 'compat-demo-i18next';

/**
 * Standard i18next setup, without `resources` nor backend: the messages come
 * from the dictionaries Intlayer builds out of the `.content.ts` files. Astro
 * and the DOM escape every text they render, so i18next does not escape them
 * first.
 */
void i18next.init({
  ns: [COMPAT_NAMESPACE],
  defaultNS: COMPAT_NAMESPACE,
  interpolation: { escapeValue: false },
});

export default i18next;
