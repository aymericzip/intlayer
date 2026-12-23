<script lang="ts">
import type { ComponentType } from 'svelte';
import type { HTMLComponents } from '../html/types';
import type { ParsedMarkdown } from './compiler';
import { getMarkdownContext, type MarkdownProviderOptions } from './context';

type MarkdownRendererProps = MarkdownProviderOptions & {
  value: string | ParsedMarkdown;
  /** Component overrides, merged over the ones of the nearest provider. */
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: string | ComponentType;
};

const {
  value,
  components,
  wrapper,
  forceBlock,
  forceInline,
  preserveFrontmatter,
  tagfilter,
}: MarkdownRendererProps = $props();

const context = getMarkdownContext();

const htmlContent = $derived(
  context.renderMarkdown(
    value,
    {
      forceBlock,
      forceInline,
      preserveFrontmatter,
      tagfilter,
    },
    {
      ...(context.components ?? {}),
      ...(components ?? {}),
    },
    wrapper
  )
);
</script>

{#await htmlContent then resolvedHtmlContent}
  {@html resolvedHtmlContent}
{/await}
