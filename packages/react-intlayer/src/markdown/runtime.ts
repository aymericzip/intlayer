import type { HTMLTag, MarkdownRuntime } from '@intlayer/core/markdown';
import {
  cloneElement,
  createElement,
  Fragment,
  type ReactElement,
  type ReactNode,
} from 'react';

/**
 * React-specific runtime for the markdown processor.
 * Implements the MarkdownRuntime interface using React's primitives.
 */
let REACT_ELEMENT_TYPE: symbol;
try {
  const sample = createElement('div');
  REACT_ELEMENT_TYPE =
    sample &&
    typeof sample === 'object' &&
    '$$typeof' in sample &&
    typeof sample.$$typeof === 'symbol'
      ? (sample.$$typeof as symbol)
      : Symbol.for('react.transitional.element');
} catch {
  REACT_ELEMENT_TYPE = Symbol.for('react.transitional.element');
}

/**
 * React-specific runtime for the markdown processor.
 * Implements the MarkdownRuntime interface using React's primitives.
 */
export const reactRuntime: MarkdownRuntime = {
  /**
   * Creates a React element.
   * Handles the conversion of props and children to React format.
   */
  createElement: (
    type: string | any,
    props: Record<string, any> | null,
    ...children: any[]
  ): ReactNode => {
    // `key` must not survive as an own property: React warns when a props
    // object that owns `key` is later spread into JSX by a custom renderer.
    // Copied in a loop, several times faster than with a rest pattern.
    const finalProps: Record<string, any> = {};

    for (const name in props) {
      if (name !== 'key') finalProps[name] = props[name];
    }

    const rawKey = props?.key;
    const key: string | null = rawKey != null ? String(rawKey) : null;

    if (children.length) {
      finalProps.children = children.length === 1 ? children[0] : children;
    }

    const element = {
      $$typeof: REACT_ELEMENT_TYPE,
      type,
      key,
      ref: null,
      props: finalProps,
      _owner: null,
    };

    return (process.env.NODE_ENV === 'production'
      ? element
      : {
          ...element,
          _store: {},
          _debugStack: null,
          _debugTask: null,
        }) as unknown as ReactNode;
  },

  /**
   * Clones a React element with new props.
   */
  cloneElement: (
    element: unknown,
    props: Record<string, any>,
    ...children: any[]
  ): ReactNode => {
    if (children.length === 0) {
      return cloneElement(element as ReactElement, props);
    }
    return cloneElement(element as ReactElement, props, ...children);
  },

  /**
   * React Fragment component.
   */
  Fragment,

  /**
   * React-specific prop normalization.
   * React uses className instead of class, htmlFor instead of for, etc.
   * The core processor already handles ATTRIBUTE_TO_NODE_PROP_MAP,
   * so this is mostly a no-op but can be used for additional React-specific transforms.
   */
  normalizeProps: (
    _tag: HTMLTag,
    props: Record<string, any>
  ): Record<string, any> => {
    // The core already handles class -> className and for -> htmlFor
    // via ATTRIBUTE_TO_NODE_PROP_MAP in the attrStringToMap function.
    // This hook is available for any additional React-specific transforms.
    return props;
  },
};

/**
 * Creates a React runtime with custom createElement for advanced use cases.
 * Useful for wrapping elements or adding middleware.
 */
export const createReactRuntime = (
  options: {
    onCreateElement?: (
      type: string | any,
      props: Record<string, any> | null,
      children: any[]
    ) => ReactNode;
  } = {}
): MarkdownRuntime => {
  const { onCreateElement } = options;

  if (onCreateElement) {
    return {
      ...reactRuntime,
      createElement: (
        type: string | any,
        props: Record<string, any> | null,
        ...children: any[]
      ): ReactNode => {
        return onCreateElement(type, props, children);
      },
    };
  }

  return reactRuntime;
};
