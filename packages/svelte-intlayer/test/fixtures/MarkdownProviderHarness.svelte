<script lang="ts">
import type { ComponentProps } from 'svelte';
import MarkdownProvider from '../../src/markdown/MarkdownProvider.svelte';
import MarkdownRenderer from '../../src/markdown/MarkdownRenderer.svelte';

type MarkdownProviderHarnessProps = ComponentProps<typeof MarkdownProvider> & {
  value: string;
  rendererComponents?: ComponentProps<typeof MarkdownRenderer>['components'];
};

const {
  value,
  rendererComponents,
  ...providerProps
}: MarkdownProviderHarnessProps = $props();
</script>

<MarkdownProvider {...providerProps}>
  <MarkdownRenderer {value} components={rendererComponents} />
</MarkdownProvider>
