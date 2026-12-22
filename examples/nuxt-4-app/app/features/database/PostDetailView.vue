<script setup lang="ts">
/**
 * A post with its served variant, its Markdown body, its author, its latest
 * comments, the translation status of each field and its titles.
 */
import type { DatabaseLocale, Id, RecordVariantValue } from '@intlayer/db';
import { useIntlayer } from 'vue-intlayer';
import { MarkdownRenderer } from 'vue-intlayer/markdown';
import Panel from '../../components/ui/Panel.vue';
import DatabaseChip from './DatabaseChip.vue';
import DatabaseErrorMessage from './DatabaseErrorMessage.vue';
import DatabaseSubTitle from './DatabaseSubTitle.vue';
import PostTitles from './PostTitles.vue';
import { type AbTestGroup, getPostDetail } from './reads';
import { useDatabaseRead } from './useDatabaseRead';

const { postId, locale, group } = defineProps<{
  postId: Id<'blogPost'>;
  locale: DatabaseLocale;
  group: AbTestGroup;
}>();

defineEmits<{ close: [] }>();

const content = useIntlayer('database-demo');
const postDetail = useDatabaseRead(
  () => `post:${postId}:${locale}:${group}`,
  () => getPostDetail(postId, locale, group)
);

/** Variant of a record as `_variant` returns it, for display. */
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};
</script>

<template>
  <Panel class="min-w-0">
    <template #title>
      <span class="flex items-center justify-between gap-2">
        <content.post.title />
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
          @click="$emit('close')"
        >
          <content.post.close />
        </button>
      </span>
    </template>

    <p v-if="postDetail.status === 'loading'" class="text-sm text-neutral">
      <content.loading />
    </p>
    <DatabaseErrorMessage
      v-else-if="postDetail.status === 'error'"
      :error="postDetail.error"
    />
    <p v-else-if="!postDetail.data" class="text-sm text-neutral">
      <content.post.notFound />
    </p>
    <article v-else>
      <h3 class="text-lg font-medium">{{ postDetail.data.title }}</h3>
      <div class="mt-1 text-xs text-neutral">
        <content.abTest.servedVariant />:
        <code class="font-mono">{{
          formatVariant(
            postDetail.data._variant,
            String(content.abTest.baseRecord)
          )
        }}</code>
      </div>

      <div class="prose-content mt-3">
        <MarkdownRenderer :content="postDetail.data.content" />
      </div>

      <p v-if="postDetail.data.author" class="mt-3 text-sm text-neutral">
        <strong class="text-foreground">{{
          postDetail.data.author.name
        }}</strong>
        {{ postDetail.data.author.bio }}
      </p>

      <DatabaseSubTitle><content.post.latestComments /></DatabaseSubTitle>
      <ul class="space-y-1 text-sm">
        <li
          v-for="comment in postDetail.data.comments.items"
          :key="comment._id"
        >
          <strong>{{ comment.authorName }}</strong
          >: {{ comment.body }}
        </li>
      </ul>

      <DatabaseSubTitle>
        <content.post.translationStatus />
      </DatabaseSubTitle>
      <div class="flex flex-wrap gap-1.5">
        <DatabaseChip
          v-for="(status, field) in postDetail.data._translation"
          :key="field"
        >
          {{ field }}: {{ status }}
        </DatabaseChip>
      </div>

      <PostTitles :post-id="postId" />
    </article>
  </Panel>
</template>
