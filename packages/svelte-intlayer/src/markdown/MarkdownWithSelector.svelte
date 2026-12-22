<script lang="ts">
import type { KeyPath } from '@intlayer/types/keyPath';
import type { ComponentProps } from 'svelte';
import ContentSelector from '../editor/ContentSelector.svelte';
import { getEditedContentSource } from '../editor/editedContentSource';
import MarkdownRenderer from './MarkdownRenderer.svelte';

type MarkdownWithSelectorProps = ComponentProps<typeof MarkdownRenderer> & {
  dictionaryKey: string;
  keyPath: KeyPath[];
};

const {
  dictionaryKey,
  keyPath,
  value,
  ...rendererProps
}: MarkdownWithSelectorProps = $props();

// Live preview of the source edited in the visual editor
const editedSource = $derived(getEditedContentSource(dictionaryKey, keyPath));
</script>

<ContentSelector {dictionaryKey} {keyPath}>
  <MarkdownRenderer {...rendererProps} value={$editedSource ?? value} />
</ContentSelector>
