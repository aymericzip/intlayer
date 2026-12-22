<script setup lang="ts">
/**
 * Localized error page: Nuxt renders it, with the right status code, for a
 * URL no page matches (`/fr/nope`, `/xx`) and for any error thrown while
 * rendering. No route matched, so `nuxt-intlayer` fell back to the default
 * locale: the locale is read again from the URL prefix.
 */
import {
  defaultLocale,
  getHTMLTextDir,
  getIntlayer,
  getLocaleFromPath,
  getLocaleLang,
  getLocalizedUrl,
} from 'intlayer';
import { computed } from 'vue';
import { createIntlayerClient, useIntlayer } from 'vue-intlayer';
import type { NuxtError } from '#app';
import { useHead, useRoute } from '#imports';
import Header from '~/components/layout/Header.vue';

const props = defineProps<{ error: NuxtError }>();

const locale = getLocaleFromPath(useRoute().path) ?? defaultLocale;

// Same call as the `nuxt-intlayer` plugin: the header follows this locale too
createIntlayerClient().setLocale(locale);

const content = useIntlayer('error-page');
const isNotFound = computed(() => props.error.statusCode === 404);

// Plain strings for the head: the reactive nodes of `useIntlayer` render
// components, which break the hydration of the page when Unhead reads them
const { notFoundTitle, errorTitle } = getIntlayer('error-page', locale);

useHead({
  title: () => (isNotFound.value ? notFoundTitle : errorTitle),
  htmlAttrs: { lang: getLocaleLang(locale), dir: getHTMLTextDir(locale) },
  meta: [{ name: 'robots', content: 'noindex' }],
});
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <Header />
    <main class="grid flex-1 place-items-center px-6 py-16 text-center">
      <div>
        <p class="font-mono text-xs text-neutral">{{ error.statusCode }}</p>
        <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">
          <content.notFoundTitle v-if="isNotFound" />
          <content.errorTitle v-else />
        </h1>
        <p class="mt-5 text-neutral">
          <content.notFoundDescription v-if="isNotFound" />
          <content.errorDescription v-else />
        </p>
        <NuxtLink
          :to="getLocalizedUrl('/', locale)"
          class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
        >
          <content.backHome />
        </NuxtLink>
      </div>
    </main>
  </div>
</template>
