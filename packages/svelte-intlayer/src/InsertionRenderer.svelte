<script lang="ts">
import type { NodeProps } from '@intlayer/core/interpreter';
import type { Component } from 'svelte';
import ContentSelector from './editor/ContentSelector.svelte';
import IntlayerNodeWrapper from './IntlayerNodeWrapper.svelte';

type InsertionRendererProps = {
  dictionaryKey: NodeProps['dictionaryKey'];
  keyPath: NodeProps['keyPath'];
  /** Text chunks and inserted values, in the order of the template. */
  parts: unknown[];
};

const { dictionaryKey, keyPath, parts }: InsertionRendererProps = $props();
</script>

<ContentSelector {dictionaryKey} {keyPath}>
  {#each parts as part}{#if typeof part === 'function'}<IntlayerNodeWrapper
        Renderer={part as Component<Record<string, unknown>>}
      />{:else}{part}{/if}{/each}
</ContentSelector>
