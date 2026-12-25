<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import type {Snippet} from 'svelte';
import Panel from '../../components/ui/Panel.svelte';
let {title,path,children}:{title:unknown;path:string;children:Snippet}=$props();
</script>
<Panel>
{#snippet heading()}
<span class="flex flex-wrap items-baseline justify-between gap-2">
  <ContentNode node={title} /><span dir="ltr" class="font-mono text-xs text-neutral">{path}</span>
</span>
{/snippet}
{@render children()}
</Panel>
