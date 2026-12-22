<script lang="ts">
import type { KeyPath } from '@intlayer/types/keyPath';
import ContentSelector from '../editor/ContentSelector.svelte';
import { getEditedContentSource } from '../editor/editedContentSource';
import HTMLRenderer from './HTMLRenderer.svelte';
import type { HTMLComponents } from './types';

type HTMLWithSelectorProps = {
  dictionaryKey: string;
  keyPath: KeyPath[];
  value: string;
  components?: HTMLComponents<'permissive', {}>;
};

const {
  dictionaryKey,
  keyPath,
  value,
  components = {},
}: HTMLWithSelectorProps = $props();

// Live preview of the source edited in the visual editor
const editedSource = $derived(getEditedContentSource(dictionaryKey, keyPath));
</script>

<ContentSelector {dictionaryKey} {keyPath}>
  <HTMLRenderer value={$editedSource ?? value} {components} />
</ContentSelector>
