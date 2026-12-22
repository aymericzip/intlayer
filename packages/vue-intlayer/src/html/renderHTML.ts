import { getHTML } from '@intlayer/core/interpreter';
import { VOID_HTML_ELEMENTS } from '@intlayer/core/transpiler';
import { type Component, h, type VNode, type VNodeChild } from 'vue';
import type { HTMLComponents } from './types';

export type RenderHTMLProps = {
  /**
   * Component overrides for HTML tags.
   */
  components?: HTMLComponents<'permissive', {}>;
};

/**
 * Props `getHTML` passes to a tag renderer: the tag attributes, its `key` and
 * its rendered children.
 */
type HTMLTagProps = {
  children?: VNodeChild[];
  [attribute: string]: unknown;
};

type HTMLTagRenderer = (props: HTMLTagProps) => VNode;

const STANDARD_TAG_PATTERN = /^[a-z][a-z0-9]*$/;

/**
 * Renders a native tag. Void elements (`<br>`, `<img>`…) drop their children.
 */
const renderNativeTag =
  (tagName: string): HTMLTagRenderer =>
  ({ children, ...attributes }) =>
    VOID_HTML_ELEMENTS.has(tagName)
      ? h(tagName, attributes)
      : h(tagName, attributes, children);

/**
 * Renders a component, its children passed as the default slot.
 */
const renderComponent =
  (component: Component): HTMLTagRenderer =>
  ({ children, ...attributes }) =>
    h(component, attributes, { default: () => children ?? [] });

/**
 * Renders HTML-like content to VNodes with the provided components.
 *
 * Tags without an override render as native elements.
 */
export const renderHTML = (
  content: string,
  { components = {} }: RenderHTMLProps = {}
): VNodeChild => {
  const userRenderers: Record<string, HTMLTagRenderer> = {};

  for (const [tagName, component] of Object.entries(components)) {
    if (!component) continue;

    userRenderers[tagName] =
      typeof component === 'string'
        ? renderNativeTag(component)
        : renderComponent(component as Component);
  }

  // Standard lowercase tags are resolved lazily, without a hardcoded list
  const renderers = new Proxy(userRenderers, {
    get: (target, tagName) => {
      if (typeof tagName !== 'string') return undefined;

      if (Object.hasOwn(target, tagName)) return target[tagName];

      return STANDARD_TAG_PATTERN.test(tagName)
        ? renderNativeTag(tagName)
        : undefined;
    },
  });

  return getHTML(content, renderers);
};
