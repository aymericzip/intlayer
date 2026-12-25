<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { type Id } from '@intlayer/db';
import { useIntlayer } from 'svelte-intlayer';
import { useDate } from 'svelte-intlayer/format';
import { cn } from '../../components/ui/cn';
import { type PostSummary } from './reads';
import Chip from './Chip.svelte';
let props: {
  post: PostSummary;
  isSelected: boolean;
  onSelect: (postId: Id<'blogPost'>) => void;
} = $props();

  const content = useIntlayer('database-demo');
  const formatDate = useDate();

  

</script>
<li>
      <button type="button" onclick={() => props.onSelect(props.post._id)} class={cn(
          'w-full cursor-pointer rounded-lg px-3 py-2.5 text-start transition-colors',
          props.isSelected ? 'bg-card-hover' : 'hover:bg-card-hover/60'
        )}>
        <span class="block text-sm font-medium">{props.post.title}</span>
        <span class="mt-0.5 block text-xs text-neutral">
          {props.post.excerpt}
        </span>
        <span class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-neutral">
          {#if props.post.author}<ContentNode node={$content.byAuthor({ name: props.post.author.name })} />{/if}{' '}
          · {$formatDate(props.post.publishedAt, { dateStyle: 'medium', timeZone: 'UTC' })} ·{' '}
          <ContentNode node={$content.commentCount(props.post.comments.count)} />
          {#each props.post.tags as tag}<Chip>{tag.label}</Chip>{/each}
        </span>
      </button>
    </li>
