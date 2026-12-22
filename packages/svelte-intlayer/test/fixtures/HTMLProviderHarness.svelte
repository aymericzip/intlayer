<script lang="ts">
import type { ComponentProps } from 'svelte';
import HTMLProvider from '../../src/html/HTMLProvider.svelte';
import HTMLRenderer from '../../src/html/HTMLRenderer.svelte';

type HTMLProviderHarnessProps = ComponentProps<typeof HTMLProvider> & {
  value: string;
  rendererComponents?: ComponentProps<typeof HTMLRenderer>['components'];
};

const {
  value,
  rendererComponents,
  ...providerProps
}: HTMLProviderHarnessProps = $props();
</script>

<HTMLProvider {...providerProps}>
  <HTMLRenderer {value} components={rendererComponents} />
</HTMLProvider>
