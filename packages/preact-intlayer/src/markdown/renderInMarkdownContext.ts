import type { ComponentChildren, ComponentType, JSX } from 'preact';
import type { HTMLComponents } from '../html/types';
import { compileMarkdown, type ParsedMarkdown } from './compiler';
import type {
  MarkdownContextValue,
  MarkdownProviderOptions,
} from './MarkdownProvider';

/**
 * Renders markdown with the nearest `MarkdownProvider`. The provider only
 * hands over its options: compiling here keeps the compiler in the chunk of
 * the renderers, out of the one holding the provider.
 */
export const renderInMarkdownContext = (
  context: MarkdownContextValue,
  markdown: string | ParsedMarkdown,
  options?: MarkdownProviderOptions,
  components?: HTMLComponents<'permissive', {}>,
  wrapper?: ComponentType<unknown> | keyof JSX.IntrinsicElements
): ComponentChildren | Promise<ComponentChildren> =>
  context.getCompilerOptions
    ? (compileMarkdown(
        markdown,
        context.getCompilerOptions(options, components, wrapper)
      ) as ComponentChildren)
    : context.renderMarkdown(markdown, options, components, wrapper);
