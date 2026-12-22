<script lang="ts">
import type { ComponentType, Snippet } from 'svelte';
import type { HTMLComponents } from '../html/types';
import { compileMarkdown, type ParsedMarkdown } from './compiler';
import { type MarkdownProviderOptions, setMarkdownContext } from './context';

type MarkdownProviderProps = MarkdownProviderOptions & {
  /** Component overrides for the Markdown tags, applied to every render below. */
  components?: HTMLComponents<'permissive', {}>;
  /** Element or component wrapping the rendered Markdown. */
  wrapper?: string | ComponentType;
  /**
   * Replaces the built-in renderer. Receives the Markdown source. A method, so
   * renderers typing their parameters more narrowly are still accepted.
   */
  renderMarkdown?(
    markdown: string,
    options?: MarkdownProviderOptions,
    components?: HTMLComponents<'permissive', {}>,
    wrapper?: string | ComponentType
  ): string | Promise<string>;
  children?: Snippet;
};

const {
  components,
  wrapper,
  forceBlock,
  forceInline,
  preserveFrontmatter,
  tagfilter,
  renderMarkdown: customRenderMarkdown,
  children,
}: MarkdownProviderProps = $props();

/** Reads the props on every call, so renders follow prop changes. */
const internalRenderMarkdown = (
  markdown: string | ParsedMarkdown,
  options?: MarkdownProviderOptions,
  componentsOverride?: HTMLComponents<'permissive', {}>,
  wrapperOverride?: string | ComponentType
) => {
  // A custom renderer takes the Markdown source, not a parsed tree
  if (
    typeof customRenderMarkdown === 'function' &&
    typeof markdown === 'string'
  ) {
    return customRenderMarkdown(
      markdown,
      options,
      componentsOverride,
      wrapperOverride
    );
  }

  const resolvedWrapper = wrapperOverride || wrapper;

  return compileMarkdown(markdown, {
    forceBlock: options?.forceBlock ?? forceBlock,
    forceInline: options?.forceInline ?? forceInline,
    preserveFrontmatter: options?.preserveFrontmatter ?? preserveFrontmatter,
    tagfilter: options?.tagfilter ?? tagfilter,
    wrapper: resolvedWrapper as string,
    forceWrapper: !!resolvedWrapper,
    components: {
      ...(components ?? {}),
      ...(componentsOverride ?? {}),
    },
  });
};

setMarkdownContext({
  get components() {
    return components;
  },
  renderMarkdown: internalRenderMarkdown,
});
</script>

{@render children?.()}
