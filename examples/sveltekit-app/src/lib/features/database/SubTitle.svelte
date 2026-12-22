<script lang="ts">
import type { Snippet } from 'svelte';
let props: { children: Snippet } = $props();


</script>
<div class="mt-4 mb-2 text-xs font-medium text-neutral">{@render props.children()}</div>
