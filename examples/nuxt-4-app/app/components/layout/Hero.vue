<script setup lang="ts">
/** Title of the page, its two actions, and the content file behind it. */
import { getLocalizedUrl } from 'intlayer';
import { computed, h } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import { useTracker } from 'vue-intlayer/analytics';
import Icon from '../ui/Icon.vue';
import TitleSnippet from './TitleSnippet.vue';

defineProps<{ featureCount: number }>();

const content = useIntlayer('showcase');
const frameworkName = h('span', { class: 'text-accent' }, 'Nuxt');
const { locale } = useLocale();
const { track } = useTracker();

const documentationUrl = computed(() =>
  getLocalizedUrl(
    'https://intlayer.org/doc/environment/nuxt-and-vue',
    locale.value
  )
);
</script>

<template>
  <section
    id="top"
    class="grid grid-cols-1 items-center gap-12 border-b border-border px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-24"
  >
    <div>
      <p class="font-mono text-xs text-neutral">
        <content.hero.framework /> ·
        <component :is="content.hero.featureCount({ count: featureCount })" />
      </p>
      <h1
        class="mt-4 max-w-2xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance sm:text-5xl"
      >
        <component :is="content.hero.title({ framework: frameworkName })" />
      </h1>
      <p class="mt-5 max-w-xl text-lg leading-7 text-neutral">
        <content.hero.description />
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a
          href="#locale"
          @click="track('features_browse_click')"
          class="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
        >
          <content.hero.browse />
          <Icon name="ArrowRightIcon" />
        </a>
        <a
          :href="documentationUrl"
          target="_blank"
          rel="noopener"
          @click="track('documentation_click')"
          class="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]"
        >
          <content.header.documentation />
          <Icon name="ArrowUpRightIcon" />
        </a>
      </div>
    </div>

    <TitleSnippet />
  </section>
</template>
