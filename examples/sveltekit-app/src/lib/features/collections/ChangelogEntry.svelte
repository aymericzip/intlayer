<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import {compileMarkdown} from 'svelte-intlayer/markdown';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
let props: { itemId: string } = $props();

  const entry = useIntlayer('changelog', () => ({ item: props.itemId }));

  

  

</script>
{#if $entry}<article>
      <CodeBlock code={`useIntlayer('changelog', () => ({ item: '${props.itemId}' }))`} class="mb-3 wrap-break-word whitespace-pre-wrap" />
      <h3 class="text-lg font-medium"><ContentNode node={$entry.title} /></h3>
      <p class="mt-1 text-sm text-neutral"><ContentNode node={$entry.summary} /></p>
      <div class="prose-content mt-3 border-t border-border pt-3">
        {@html compileMarkdown($entry.body.value)}
      </div>
    </article>{/if}
