import type { HTMLComponents } from '../html/types';
import { compileMarkdown, type ParsedMarkdown } from './compiler';
import {
  type MarkdownProviderOptions,
  toCompilerOptions,
  useMarkdown,
} from './installIntlayerMarkdown';

export type RenderMarkdownProps = MarkdownProviderOptions & {
  components?: HTMLComponents<'permissive', {}>;
  wrapper?: string;
};

/**
 * Renders markdown to an HTML string with the given components, without using
 * the global provider.
 *
 * @example
 * ```ts
 * import { renderMarkdown } from 'vanilla-intlayer/markdown';
 *
 * document.querySelector('#content').innerHTML = renderMarkdown('# Hello **World**');
 * ```
 */
export const renderMarkdown = (
  content: string | ParsedMarkdown,
  { components, wrapper, ...options }: RenderMarkdownProps = {}
): string =>
  compileMarkdown(content, toCompilerOptions({}, options, components, wrapper));

/**
 * Returns a render function that uses the global provider's configuration
 * (installed via `installIntlayerMarkdown`), falling back to `compileMarkdown`.
 */
export const useMarkdownRenderer = (
  props: RenderMarkdownProps = {}
): ((content: string | ParsedMarkdown) => string | Promise<string>) => {
  const provider = useMarkdown();

  return (content: string | ParsedMarkdown) =>
    provider.renderMarkdown(
      content,
      {
        forceBlock: props.forceBlock,
        forceInline: props.forceInline,
        preserveFrontmatter: props.preserveFrontmatter,
        tagfilter: props.tagfilter,
      },
      props.components,
      props.wrapper
    );
};
