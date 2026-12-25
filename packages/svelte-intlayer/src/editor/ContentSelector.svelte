<script lang="ts">
import { isEnabled } from '@intlayer/core/editor';
import type { NodeProps } from '@intlayer/core/interpreter';
import { onMount, type Snippet } from 'svelte';

type ContentSelectorProps = {
  dictionaryKey: NodeProps['dictionaryKey'];
  keyPath: NodeProps['keyPath'];
  /** The content node to make selectable in the visual editor. */
  children?: Snippet;
};

const { dictionaryKey, keyPath, children }: ContentSelectorProps = $props();

// The server is never in the editor frame and renders no wrapper: wrap once
// mounted, so hydration finds the markup the server rendered
let isMounted = $state(false);

if (process.env.INTLAYER_EDITOR_ENABLED !== 'false' && isEnabled) {
  onMount(() => {
    isMounted = true;
  });
}
</script>

{#if isMounted}
  <intlayer-content-selector-wrapper
    key-path={JSON.stringify(keyPath)}
    dictionary-key={dictionaryKey}
  >
    {@render children?.()}
  </intlayer-content-selector-wrapper>
{:else}
  {@render children?.()}
{/if}
