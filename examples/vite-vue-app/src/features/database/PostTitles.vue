<script setup lang="ts">
/** Title of the post in the visible locales, read without a `locale`. */
import type { Id } from '@intlayer/db';
import { computed } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import DatabaseSubTitle from './DatabaseSubTitle.vue';
import { getPostTitles } from './reads';
import { useDatabaseRead } from './useDatabaseRead';

const { postId } = defineProps<{ postId: Id<'blogPost'> }>();

const content = useIntlayer('database-demo');
const { locale } = useLocale();
const postTitles = useDatabaseRead(
  () => `post-titles:${postId}`,
  () => getPostTitles(postId)
);

/** The titles shown, and how many locales are left out. */
const listedTitles = computed(() => {
  if (postTitles.value.status !== 'success' || !postTitles.value.data) {
    return undefined;
  }

  const titles: Partial<Record<string, string>> = postTitles.value.data.title;
  const { visibleLocales, hiddenCount } = getVisibleLocales(
    Object.keys(titles),
    locale.value
  );

  return {
    titles: visibleLocales.map((titleLocale) => ({
      locale: titleLocale,
      title: titles[titleLocale],
    })),
    hiddenCount,
  };
});
</script>

<template>
  <template v-if="listedTitles">
    <DatabaseSubTitle>
      <content.post.titleInEveryLocale />
    </DatabaseSubTitle>
    <ul class="space-y-1 text-sm">
      <li v-for="listedTitle in listedTitles.titles" :key="listedTitle.locale">
        <code class="me-2 font-mono text-xs text-neutral">
          {{ listedTitle.locale }}
        </code>
        {{ listedTitle.title }}
      </li>
      <li
        v-if="listedTitles.hiddenCount > 0"
        class="font-mono text-xs text-neutral"
      >
        + {{ listedTitles.hiddenCount }}
      </li>
    </ul>
  </template>
</template>
