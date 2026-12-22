<script setup lang="ts">
/** The latest posts in the current locale and A/B test group. */
import type { DatabaseLocale, Id } from '@intlayer/db';
import { useIntlayer } from 'vue-intlayer';
import Panel from '../../components/ui/Panel.vue';
import DatabaseErrorMessage from './DatabaseErrorMessage.vue';
import PostListItem from './PostListItem.vue';
import { type AbTestGroup, listLatestPosts } from './reads';
import { useDatabaseRead } from './useDatabaseRead';

const { locale, group } = defineProps<{
  locale: DatabaseLocale;
  group: AbTestGroup;
  selectedPostId: Id<'blogPost'> | null;
}>();

defineEmits<{ select: [postId: Id<'blogPost'>] }>();

const content = useIntlayer('database-demo');
// Every input of the read is in its key: a new locale or group reads again
const latestPosts = useDatabaseRead(
  () => `latest-posts:${locale}:${group}`,
  () => listLatestPosts(locale, group)
);
</script>

<template>
  <Panel :title="content.latestPosts" class="min-w-0">
    <p v-if="latestPosts.status === 'loading'" class="text-sm text-neutral">
      <content.loading />
    </p>
    <DatabaseErrorMessage
      v-else-if="latestPosts.status === 'error'"
      :error="latestPosts.error"
    />
    <p
      v-else-if="latestPosts.data.items.length === 0"
      class="text-sm text-neutral"
    >
      <content.noPosts />
    </p>
    <ul v-else class="space-y-1">
      <PostListItem
        v-for="post in latestPosts.data.items"
        :key="post._id"
        :post="post"
        :is-selected="post._id === selectedPostId"
        @select="$emit('select', $event)"
      />
    </ul>
  </Panel>
</template>
