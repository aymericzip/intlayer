import type {
  ComponentChildren,
  ComponentType,
  FunctionComponent,
  JSX,
} from 'preact';
import type { HTMLComponents } from '../html/types';
import {
  compileMarkdown,
  type MarkdownCompilerOptions,
  type ParsedMarkdown,
} from './compiler';
import {
  type MarkdownProviderOptions,
  useMarkdownContext,
} from './MarkdownProvider';
import { renderInMarkdownContext } from './renderInMarkdownContext';

export type RenderMarkdownProps = MarkdownProviderOptions & {
  /**
   * Component overrides for HTML tags.
   * Only used if not wrapped in a MarkdownProvider.
   */
  components?: HTMLComponents<'permissive', {}>;
  /**
   * Wrapper element or component to be used when there are multiple children.
   * Only used if not wrapped in a MarkdownProvider.
   */
  wrapper?: ComponentType<any> | keyof JSX.IntrinsicElements;
};

export const renderMarkdown = (
  content: string | ParsedMarkdown,
  {
    components,
    wrapper,
    forceBlock,
    forceInline,
    preserveFrontmatter,
    tagfilter,
  }: RenderMarkdownProps = {}
): JSX.Element => {
  // Map public options to internal processor options
  const internalOptions: MarkdownCompilerOptions = {
    components,
    forceBlock,
    forceInline,
    wrapper: wrapper as any,
    forceWrapper: !!wrapper,
    preserveFrontmatter,
    tagfilter,
  };

  return compileMarkdown(content, internalOptions) as JSX.Element;
};

export const useMarkdownRenderer = ({
  components,
  wrapper,
  forceBlock,
  forceInline,
  preserveFrontmatter,
  tagfilter,
}: RenderMarkdownProps = {}) => {
  const context = useMarkdownContext();

  return (content: string | ParsedMarkdown) => {
    if (context) {
      return renderInMarkdownContext(
        context,
        content,
        {
          forceBlock,
          forceInline,
          preserveFrontmatter,
          tagfilter,
        },
        components,
        wrapper
      );
    }

    return renderMarkdown(content, {
      components,
      wrapper,
      forceBlock,
      forceInline,
      preserveFrontmatter,
      tagfilter,
    });
  };
};

export type MarkdownRendererProps = RenderMarkdownProps & {
  /**
   * The markdown content to render.
   */
  children: string | ParsedMarkdown;
  /**
   * Custom render function for markdown.
   * If provided, it will overwrite context and default rendering.
   */
  renderMarkdown?: (
    markdown: string | ParsedMarkdown,
    options?: {
      components?: HTMLComponents<'permissive', {}>;
      wrapper?: ComponentType<any> | keyof JSX.IntrinsicElements;
      forceBlock?: boolean;
      forceInline?: boolean;
      preserveFrontmatter?: boolean;
      tagfilter?: boolean;
    }
  ) => ComponentChildren | Promise<ComponentChildren>;
};

/**
 * Preact component that renders markdown to JSX.
 *
 * It uses the renderMarkdown function from the MarkdownProvider context if available.
 * Otherwise, it falls back to the default compiler with provided components and options.
 */
export const MarkdownRenderer: FunctionComponent<MarkdownRendererProps> = ({
  children = '',
  components,
  wrapper,
  forceBlock,
  forceInline,
  preserveFrontmatter,
  tagfilter,
  renderMarkdown: customRenderMarkdown,
}) => {
  const context = useMarkdownContext();

  if (customRenderMarkdown) {
    return (
      <>
        {customRenderMarkdown(children, {
          components,
          wrapper,
          forceBlock,
          forceInline,
          preserveFrontmatter,
          tagfilter,
        })}
      </>
    );
  }

  if (context) {
    return (
      <>
        {renderInMarkdownContext(
          context,
          children,
          {
            forceBlock,
            forceInline,
            preserveFrontmatter,
            tagfilter,
          },
          components,
          wrapper
        )}
      </>
    );
  }

  return renderMarkdown(children, {
    components,
    wrapper,
    forceBlock,
    forceInline,
    preserveFrontmatter,
    tagfilter,
  });
};
