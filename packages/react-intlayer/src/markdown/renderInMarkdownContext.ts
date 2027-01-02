import type { FC, HTMLAttributes, ReactNode } from 'react';
import type { HTMLComponents } from '../html/HTMLComponentTypes';
import type {
  MarkdownContextValue,
  MarkdownProviderOptions,
} from './MarkdownProvider';
import { compileMarkdown, type ParsedMarkdown } from './processor';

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
  wrapper?: FC<HTMLAttributes<HTMLElement>>
): ReactNode | Promise<ReactNode> =>
  context.getCompilerOptions
    ? compileMarkdown(
        markdown,
        context.getCompilerOptions(options, components, wrapper)
      )
    : context.renderMarkdown(markdown, options, components, wrapper);
