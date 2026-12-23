<script lang="ts">
import type { Component } from 'svelte';

type IntlayerNodeWrapperProps = {
  /** A component, an HTML tag name, or nothing to print the raw value. */
  Renderer?: Component<Record<string, unknown>> | string;
  rendererProps?: Record<string, unknown>;
  value?: unknown;
};

// Capitalised so Svelte resolves it as a component rather than an HTML element.
const {
  Renderer,
  rendererProps = {},
  value,
}: IntlayerNodeWrapperProps = $props();
</script>

{#if typeof Renderer === 'string'}
  <svelte:element this={Renderer} {...rendererProps}>
    {value}
  </svelte:element>
{:else if typeof Renderer === 'function'}
  <Renderer {...rendererProps}>
    {value}
  </Renderer>
{:else}
  {value}
{/if}
