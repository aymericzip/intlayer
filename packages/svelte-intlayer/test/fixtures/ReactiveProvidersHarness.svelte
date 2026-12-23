<script lang="ts">
import HTMLProvider from '../../src/html/HTMLProvider.svelte';
import HTMLRenderer from '../../src/html/HTMLRenderer.svelte';
import MarkdownProvider from '../../src/markdown/MarkdownProvider.svelte';
import MarkdownRenderer from '../../src/markdown/MarkdownRenderer.svelte';

type StringComponents = Record<string, (props: { children?: string[] }) => string>;

const { initialComponents }: { initialComponents: StringComponents } = $props();

let replacedComponents = $state.raw<StringComponents>();
const components = $derived(replacedComponents ?? initialComponents);

/** Replaces the components given to both providers. */
export const setComponents = (nextComponents: StringComponents): void => {
  replacedComponents = nextComponents;
};
</script>

<MarkdownProvider {components}>
  <MarkdownRenderer value="## Title" />
</MarkdownProvider>
<HTMLProvider {components}>
  <HTMLRenderer value="<p><strong>Bold</strong></p>" />
</HTMLProvider>
