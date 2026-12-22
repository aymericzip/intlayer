<script lang="ts">
import type { Snippet } from 'svelte';
let props: { label: unknown; children: Snippet } = $props();


</script>
<div class="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0">
    <dt class="text-sm text-neutral">{props.label}</dt>
    <dd class="text-end font-mono text-sm">{@render props.children()}</dd>
  </div>
