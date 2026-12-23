<script lang="ts">
// Legacy mode on purpose: its default slot content reaches the runes provider as `children`
import MarkdownProvider from '../../src/markdown/MarkdownProvider.svelte';
import MarkdownRenderer from '../../src/markdown/MarkdownRenderer.svelte';

export let value: string;
export let components: Record<string, unknown> = {};
</script>

<MarkdownProvider {components}>
  <MarkdownRenderer {value} />
</MarkdownProvider>
