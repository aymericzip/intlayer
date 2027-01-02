import {
  createHTMLRuntime,
  type HTMLTag,
  type MarkdownRuntime,
} from '@intlayer/core/markdown';

/**
 * Svelte-specific runtime for the markdown processor.
 * Renders markdown to HTML strings since Svelte uses {@html ...} for dynamic HTML.
 *
 * A component override is a function returning an HTML string or an element.
 */
export const svelteHtmlRuntime: MarkdownRuntime = {
  ...createHTMLRuntime((component, props, children) => {
    if (typeof component !== 'function') {
      return `<!-- Unsupported component type: ${typeof component} -->`;
    }

    try {
      const result = component({ ...props, children: children.flat() });

      return typeof result === 'string'
        ? result
        : result?.outerHTML || String(result);
    } catch {
      return `<!-- Error rendering component ${component.name || 'unknown'} -->`;
    }
  }),
  normalizeProps: (_tag: HTMLTag, props: Record<string, any>) => props,
};

export default svelteHtmlRuntime;
