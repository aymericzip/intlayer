/**
 * Lit adapter for the framework-agnostic markdown processor.
 *
 * Builds HTML strings, which are then rendered via the `unsafeHTML`
 * directive.
 */

import {
  createHTMLRuntime,
  type HTMLTag,
  type MarkdownRuntime,
  toHTML,
} from '@intlayer/core/markdown';

/**
 * Renames the props to their HTML attribute, the form component overrides
 * receive. Most elements have nothing to rename and keep their props as is.
 */
const normalizeProps = (
  _tag: HTMLTag,
  props: Record<string, any>
): Record<string, any> => {
  if (
    !('className' in props) &&
    !('htmlFor' in props) &&
    !('dangerouslySetInnerHTML' in props)
  )
    return props;

  const normalized: Record<string, any> = {};

  for (const [key, value] of Object.entries(props)) {
    if (key === 'className') {
      normalized.class = value;
    } else if (key === 'htmlFor') {
      normalized.for = value;
    } else if (key === 'dangerouslySetInnerHTML' && value?.__html) {
      normalized._innerHTML = value.__html;
    } else {
      normalized[key] = value;
    }
  }

  return normalized;
};

/**
 * Lit-specific MarkdownRuntime that produces HTML strings.
 *
 * A component is a function returning a string: its children are rendered alone
 * when it returns anything else, or throws.
 */
export const litRuntime: MarkdownRuntime = {
  ...createHTMLRuntime((component, props, children) => {
    const content = toHTML(children);

    if (typeof component !== 'function') return content;

    try {
      const result = component({ ...props, children: content });

      return typeof result === 'string' ? result : content;
    } catch {
      return content;
    }
  }),
  normalizeProps,
};

/**
 * Creates a Lit runtime with a custom createElement for advanced use cases.
 */
export const createLitRuntime = (
  options: {
    onCreateElement?: (
      type: any,
      props: Record<string, any> | null,
      children: any[]
    ) => string;
  } = {}
): MarkdownRuntime => {
  const { onCreateElement } = options;

  if (onCreateElement) {
    return {
      ...litRuntime,
      createElement: (
        type: any,
        props: Record<string, any> | null,
        ...children: any[]
      ): string => onCreateElement(type, props, children),
    };
  }

  return litRuntime;
};

export default litRuntime;
