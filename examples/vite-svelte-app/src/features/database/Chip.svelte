<script lang="ts">
import type { Snippet } from 'svelte';
let props: { children: Snippet } = $props();


</script>
<span class="rounded-md border border-border px-1.5 py-0.5 text-xs text-neutral">
    {@render props.children()}
  </span>
