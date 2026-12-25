<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { type DatabaseLocale } from '@intlayer/db';
import { type Id } from '@intlayer/db';
import { type RecordVariantValue } from '@intlayer/db';
import { useIntlayer } from 'svelte-intlayer';
import { MarkdownRenderer } from 'svelte-intlayer/markdown';
import Notice from '../../components/ui/Notice.svelte';
import Panel from '../../components/ui/Panel.svelte';
import { type AbTestGroup } from './reads';
import { getPostDetail } from './reads';
import { useDatabaseRead } from './useDatabaseRead.svelte';
import SubTitle from './SubTitle.svelte';
import DatabaseErrorMessage from './DatabaseErrorMessage.svelte';
import PostTitles from './PostTitles.svelte';
import Chip from './Chip.svelte';
const formatVariant = (
  variant: RecordVariantValue | null | undefined,
  baseRecordLabel: string
): string => {
  if (variant === null || variant === undefined) return baseRecordLabel;

  return typeof variant === 'string' ? variant : JSON.stringify(variant);
};
let props: {
  postId: Id<'blogPost'>;
  locale: DatabaseLocale;
  group: AbTestGroup;
  onClose: () => void;
} = $props();

  const dictionary = useIntlayer('database-demo');
const {
    abTest,
    post: postContent,
    loading,
    errorHint,
  } = $derived($dictionary);
  const readPostDetail = useDatabaseRead(
    () => [props.postId, props.locale, props.group] as const,
    getPostDetail
  );
  const postDetail = $derived(readPostDetail());

</script>
<Panel>{#snippet heading()}
          <span class="flex items-center justify-between gap-2">
            <ContentNode node={postContent.title} />
            <button
              type="button"
              onclick={props.onClose}
              class="cursor-pointer rounded-lg border border-border px-2 py-0.5 text-xs hover:bg-card-hover"
            >
              <ContentNode node={postContent.close} />
            </button>
          </span>{/snippet}
        {#if postDetail.status === 'loading'}<p class="text-sm text-neutral"><ContentNode node={loading} /></p>{/if}
        {#if postDetail.status === 'offline'}<Notice tone="warning"><ContentNode node={errorHint} /></Notice>{/if}
        {#if postDetail.status === 'error'}<DatabaseErrorMessage error={postDetail.error} />{/if}
        {#if postDetail.status === 'success' && !postDetail.data}<p class="text-sm text-neutral"><ContentNode node={postContent.notFound} /></p>{/if}
        {#if postDetail.status === 'success' && postDetail.data}<article>
            <h3 class="text-lg font-medium">{postDetail.data.title}</h3>
            <div class="mt-1 text-xs text-neutral">
              <ContentNode node={abTest.servedVariant} />:{' '}
              <code dir="ltr" class="font-mono">
                {formatVariant(
                  postDetail.data._variant,
                  abTest.baseRecord.value
                )}
              </code>
            </div>

            <div class="prose-content mt-3">
              <MarkdownRenderer value={postDetail.data.content} />
            </div>

            {#if postDetail.data.author}<p class="mt-3 text-sm text-neutral">
                <strong class="text-foreground">
                  {postDetail.data.author.name}
                </strong>{' '}
                {postDetail.data.author.bio}
              </p>{/if}

            <SubTitle><ContentNode node={postContent.latestComments} /></SubTitle>
            <ul class="space-y-1 text-sm">
              {#each postDetail.data.comments.items as comment}<li>
                  <strong>{comment.authorName}</strong>: {comment.body}
                </li>{/each}
            </ul>

            <SubTitle><ContentNode node={postContent.translationStatus} /></SubTitle>
            <div class="flex flex-wrap gap-1.5">
              {#each Object.entries(postDetail.data._translation) as [field, status]}<Chip>
                    {field}: {status}
                  </Chip>{/each}
            </div>

            <PostTitles postId={props.postId} />
          </article>{/if}
      </Panel>
