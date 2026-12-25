<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { type DatabaseLocale } from '@intlayer/db';
import { type Id } from '@intlayer/db';
import { useIntlayer } from 'svelte-intlayer';
import Notice from '../../components/ui/Notice.svelte';
import Panel from '../../components/ui/Panel.svelte';
import { type AbTestGroup } from './reads';
import { listLatestPosts } from './reads';
import { useDatabaseRead } from './useDatabaseRead.svelte';
import DatabaseErrorMessage from './DatabaseErrorMessage.svelte';
import PostListItem from './PostListItem.svelte';
let props: {
  locale: DatabaseLocale;
  group: AbTestGroup;
  selectedPostId: Id<'blogPost'> | null;
  onSelect: (postId: Id<'blogPost'>) => void;
} = $props();

  const content = useIntlayer('database-demo');

  const readLatestPosts = useDatabaseRead(
    () => [props.locale, props.group] as const,
    listLatestPosts
  );
  const latestPosts = $derived(readLatestPosts());

</script>
<Panel title={$content.latestPosts}>
        {#if latestPosts.status === 'loading'}<p class="text-sm text-neutral"><ContentNode node={$content.loading} /></p>{/if}
        {#if latestPosts.status === 'offline'}<Notice tone="warning"><ContentNode node={$content.errorHint} /></Notice>{/if}
        {#if latestPosts.status === 'error'}<DatabaseErrorMessage error={latestPosts.error} />{/if}
        {#if latestPosts.status === 'success'}{#if latestPosts.data.items.length === 0}<p class="text-sm text-neutral"><ContentNode node={$content.noPosts} /></p>{:else}<ul class="space-y-1">
              {#each latestPosts.data.items as post}<PostListItem post={post} isSelected={post._id === props.selectedPostId} onSelect={props.onSelect} />{/each}
            </ul>{/if}{/if}
      </Panel>
