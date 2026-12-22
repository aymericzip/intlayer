import { intlayerMarkdown } from 'vue-intlayer/markdown';
import { defineNuxtPlugin } from '#imports';
import { Callout } from '~/components/markdown/Callout';

/**
 * Components available to every Markdown node of the app (MDX). vue-intlayer
 * itself is installed by the `nuxt-intlayer` module.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(intlayerMarkdown, { components: { Callout } });
});
