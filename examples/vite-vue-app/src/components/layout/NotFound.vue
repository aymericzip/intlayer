<script setup lang="ts">
/**
 * The 404 page, in the locale of the URL prefix: `/fr/nope` answers in
 * French. Its route carries that locale; its link goes back to the home page
 * of that locale.
 */
import { getHTMLTextDir, getLocaleLang, getLocalizedUrl } from 'intlayer';
import { computed, onMounted, watch } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import { getNotFoundHead } from '../../utils/getNotFoundHead';
import { applyHeadTags } from '../../utils/headTags';
import Header from './Header.vue';

const content = useIntlayer('not-found');
const { locale } = useLocale();

const homeUrl = computed(() => getLocalizedUrl('/', locale.value));

/** `<html lang dir>` and the `noindex` head the pre-render writes. */
const syncDocumentHead = () => {
  document.documentElement.lang = getLocaleLang(locale.value);
  document.documentElement.dir = getHTMLTextDir(locale.value);
  applyHeadTags(getNotFoundHead(locale.value));
};

onMounted(syncDocumentHead);
watch(locale, syncDocumentHead);
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <Header />
    <main class="grid flex-1 place-items-center px-6 py-16 text-center">
      <div>
        <p class="font-mono text-xs text-neutral">404</p>
        <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">
          <content.title />
        </h1>
        <p class="mt-5 text-neutral"><content.description /></p>
        <RouterLink
          :to="homeUrl"
          class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
        >
          <content.backHome />
        </RouterLink>
      </div>
    </main>
  </div>
</template>
