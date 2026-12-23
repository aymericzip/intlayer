<script setup lang="ts">
/**
 * The content file that declares the hero title. It shows the first locales
 * and the current one, whose line lights up when the language changes.
 */
import { getLocaleName, localeMap } from 'intlayer';
import { computed } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import CodeBlock from '../ui/CodeBlock.vue';
import { getVisibleLocales } from '../ui/visibleLocales';
import { getTitleSnippet, LINES_BEFORE_LOCALES } from './titleSnippet';

const content = useIntlayer('showcase');
const { locale: currentLocale } = useLocale();

const visibleLocaleList = computed(() =>
  getVisibleLocales(
    localeMap(({ locale }) => locale),
    currentLocale.value
  )
);
const snippet = computed(() =>
  getTitleSnippet(
    visibleLocaleList.value.visibleLocales,
    visibleLocaleList.value.hiddenCount
  )
);
const currentLineIndex = computed(
  () =>
    LINES_BEFORE_LOCALES +
    visibleLocaleList.value.visibleLocales.indexOf(currentLocale.value)
);

const getLineClassName = (lineIndex: number): string =>
  [
    'border-s-2 px-4 transition-colors',
    lineIndex === currentLineIndex.value
      ? 'border-accent bg-accent/8'
      : 'border-transparent',
  ].join(' ');
</script>

<template>
  <figure>
    <div class="overflow-hidden rounded-xl border border-border bg-card">
      <div
        class="border-b border-border px-4 py-2.5 font-mono text-xs text-neutral"
      >
        showcase.content.ts
      </div>
      <CodeBlock
        :code="snippet"
        language="typescript"
        class="py-4 leading-5 whitespace-pre-wrap"
        :get-line-class-name="getLineClassName"
      />
      <div
        class="flex items-center justify-between gap-4 border-t border-border px-4 py-2.5 text-xs"
      >
        <CodeBlock
          inline
          code="useIntlayer('showcase').hero.title({ framework })"
        />
        <span class="text-neutral">
          <content.hero.rendered />{{ ' '
          }}<span class="text-foreground">{{
            getLocaleName(currentLocale)
          }}</span>
        </span>
      </div>
    </div>
  </figure>
</template>
