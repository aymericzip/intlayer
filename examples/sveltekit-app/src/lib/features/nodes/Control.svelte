<script lang="ts">
import type { Snippet } from 'svelte';
let props: { label: unknown; children: Snippet } = $props();


</script>
<div class="flex flex-col gap-1.5">
    <span class="text-xs text-neutral">{props.label}</span>
    {@render props.children()}
  </div>
