// @ts-nocheck -- Nuxt runtime types are provided at application level

import { getHTMLTextDir, getLocaleLang } from '@intlayer/core/localization';
import { createIntlayerClient } from 'vue-intlayer';
import { defineNuxtPlugin } from '#app';

/**
 * Keeps `<html lang dir>` in sync with the locale of the page after each
 * navigation. Reads the locale resolved by the Intlayer plugin: the route has
 * no `:locale` param on the default locale (`/`), and a param such as `en-GB`
 * is a locale, not a `lang` value.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('page:finish', () => {
    if (typeof document === 'undefined') return;

    const { locale } = nuxtApp.vueApp.runWithContext(() =>
      createIntlayerClient()
    );

    document.documentElement.lang = getLocaleLang(locale.value);
    document.documentElement.dir = getHTMLTextDir(locale.value);
  });
});
