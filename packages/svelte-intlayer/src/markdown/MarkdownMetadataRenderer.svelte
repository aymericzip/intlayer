<script lang="ts">
import { getContentNodeByKeyPath } from '@intlayer/core/dictionaryManipulator';
import { getMarkdownMetadata } from '@intlayer/core/markdown';
import type { Locale } from '@intlayer/types/allLocales';
import type { ContentNode } from '@intlayer/types/dictionary';
import type { KeyPath } from '@intlayer/types/keyPath';
import { useLocale } from '../client/useLocale';

type MarkdownMetadataRendererProps = {
  /** The full Markdown source, front matter included. */
  value: string;
  metadataKeyPath: KeyPath[];
  /** Overrides the locale of the context. */
  locale?: Locale;
};

const { value, metadataKeyPath, locale }: MarkdownMetadataRendererProps =
  $props();

const { locale: contextLocale } = useLocale();

const metadataElement = $derived(
  getContentNodeByKeyPath(
    getMarkdownMetadata(value) as ContentNode,
    metadataKeyPath,
    (locale ?? $contextLocale) as Locale
  )
);
</script>

{metadataElement}
