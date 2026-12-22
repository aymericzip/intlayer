<script setup lang="ts">
/** A post of the latest posts: title, excerpt, author, date and tags. */
import type { Id } from '@intlayer/db';
import { useIntlayer } from 'vue-intlayer';
import { useDate } from 'vue-intlayer/format';
import { cn } from '../../components/ui/cn';
import DatabaseChip from './DatabaseChip.vue';
import type { PostSummary } from './reads';

defineProps<{ post: PostSummary; isSelected: boolean }>();

defineEmits<{ select: [postId: Id<'blogPost'>] }>();

const content = useIntlayer('database-demo');
const formatDate = useDate();
</script>

<template>
  <li>
    <button
      type="button"
      :class="
        cn(
          'w-full cursor-pointer rounded-lg px-3 py-2.5 text-start transition-colors',
          isSelected ? 'bg-card-hover' : 'hover:bg-card-hover/60'
        )
      "
      @click="$emit('select', post._id)"
    >
      <span class="block text-sm font-medium">{{ post.title }}</span>
      <span class="mt-0.5 block text-xs text-neutral">{{ post.excerpt }}</span>
      <span
        class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral"
      >
        <template v-if="post.author">
          <component :is="content.byAuthor({ name: post.author.name })" />
        </template>
        ·
        {{
          formatDate(post.publishedAt, { dateStyle: 'medium', timeZone: 'UTC' })
        }}
        ·
        <component :is="content.commentCount(post.comments.count)" />
        <DatabaseChip v-for="tag in post.tags" :key="tag._id">
          {{ tag.label }}
        </DatabaseChip>
      </span>
    </button>
  </li>
</template>
