<script lang="ts">
import type { NodeProps } from '@intlayer/core/interpreter';
import type { Snippet } from 'svelte';

type ContentSelectorProps = {
  dictionaryKey: NodeProps['dictionaryKey'];
  keyPath: NodeProps['keyPath'];
  /** The content node to make selectable in the visual editor. */
  children?: Snippet;
};

const { dictionaryKey, keyPath, children }: ContentSelectorProps = $props();
</script>

<intlayer-content-selector-wrapper
  key-path={JSON.stringify(keyPath)}
  dictionary-key={dictionaryKey}
>
  {@render children?.()}
</intlayer-content-selector-wrapper>
