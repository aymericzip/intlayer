import {
  compileWithOptions,
  type MarkdownRuntime,
  renderMarkdownAst,
} from '@intlayer/core/markdown';
import type { MarkdownProviderProps } from 'solid-intlayer/markdown';
import type { JSX, ValidComponent } from 'solid-js';
import { Dynamic } from 'solid-js/web';

/** Render synchronously so Solid never has to serialize a promise of JSX. */
const runtime: MarkdownRuntime = {
  createElement: (tag, properties, ...children) => (
    <Dynamic component={tag as ValidComponent} {...properties}>
      {children.length === 1 ? children[0] : children}
    </Dynamic>
  ),
  normalizeProps: (_, { className, ...properties }) =>
    className ? { ...properties, class: className } : properties,
};

export const renderMarkdown: NonNullable<
  MarkdownProviderProps['renderMarkdown']
> = (content, options, components, wrapperTag) => {
  const wrapper = typeof wrapperTag === 'string' ? wrapperTag : undefined;
  const element =
    typeof content === 'string'
      ? compileWithOptions(content, runtime, {
          ...options,
          components,
          wrapper,
        })
      : renderMarkdownAst(
          content,
          { runtime, components },
          { ...options, wrapper }
        );
  return element as JSX.Element;
};
