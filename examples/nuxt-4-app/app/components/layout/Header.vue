<script setup lang="ts">
/** Sticky bar with the logo, the framework, the docs, the locale and the theme. */
import { getLocalizedUrl } from 'intlayer';
import { computed } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import Icon from '../ui/Icon.vue';
import LocaleSwitcher from './LocaleSwitcher.vue';
import ThemeToggle from './ThemeToggle.vue';

const content = useIntlayer('showcase');
const { locale } = useLocale();

const documentationUrl = computed(() =>
  getLocalizedUrl(
    'https://intlayer.org/doc/environment/nuxt-and-vue',
    locale.value
  )
);
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-background">
    <div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
      <a href="#top" class="flex items-center gap-2">
        <Icon name="IntlayerMark" />
        <span class="text-lg font-semibold">Intlayer</span>
      </a>
      <span aria-hidden="true" class="ms-1 text-neutral/50">/</span>
      <span class="flex items-center gap-1.5 text-sm text-neutral">
        <Icon name="NuxtMark" class="text-accent" />
        Nuxt
      </span>

      <div class="ms-auto flex items-center gap-2">
        <a
          :href="documentationUrl"
          target="_blank"
          rel="noopener"
          class="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex"
        >
          <content.header.documentation />
          <Icon name="ArrowUpRightIcon" width="14" height="14" />
        </a>
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
    </div>
  </header>
</template>
