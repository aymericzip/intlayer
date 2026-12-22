<script lang="ts">
import type { KeyPath } from '@intlayer/types/keyPath';
import type { ComponentProps } from 'svelte';
import ContentSelector from '../editor/ContentSelector.svelte';
import MarkdownMetadataRenderer from './MarkdownMetadataRenderer.svelte';

type MarkdownMetadataWithSelectorProps = {
  dictionaryKey: string;
  keyPath: KeyPath[];
  value: string;
  metadataKeyPath: KeyPath[];
  locale?: ComponentProps<typeof MarkdownMetadataRenderer>['locale'];
};

const {
  dictionaryKey,
  keyPath,
  value,
  metadataKeyPath,
  locale,
}: MarkdownMetadataWithSelectorProps = $props();
</script>

<ContentSelector {dictionaryKey} {keyPath}>
  <MarkdownMetadataRenderer {value} {metadataKeyPath} {locale} />
</ContentSelector>
