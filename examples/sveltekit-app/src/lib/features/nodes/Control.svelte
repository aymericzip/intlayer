<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import type { Snippet } from 'svelte';
let props: { label: unknown; children: Snippet } = $props();


</script>
<div class="flex flex-col gap-1.5">
    <span class="text-xs text-neutral"><ContentNode node={props.label} /></span>
    {@render props.children()}
  </div>
