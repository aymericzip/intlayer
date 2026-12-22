import { getHTML } from '@intlayer/core/interpreter';
import { VOID_HTML_ELEMENTS } from '@intlayer/core/transpiler';
import type { HTMLComponents } from './types';

export type RenderHTMLProps = {
  components?: HTMLComponents<'permissive', {}>;
};

/** Props a component of `renderHTML` receives: attributes and inner HTML. */
type ComponentProps = Record<string, unknown> & {
  children?: string | string[];
};

type StringComponent = (props: ComponentProps) => string;

/** Props that are not attributes of the rendered tag. */
const NON_ATTRIBUTE_PROPS = new Set(['children', 'key']);

/** Inner HTML of an element: the rendered children, joined. */
const joinChildren = (children: ComponentProps['children']): string =>
  Array.isArray(children) ? children.join('') : (children ?? '');

/**
 * Serializes a standard tag. Attribute values come from the source HTML as
 * written (entities included), so they are kept as they are.
 */
const renderStandardTag = (tagName: string, props: ComponentProps): string => {
  const attributes = Object.entries(props)
    .filter(([name]) => !NON_ATTRIBUTE_PROPS.has(name))
    .map(([name, value]) => `${name}="${value}"`)
    .join(' ');
  const openingTag = `<${tagName}${attributes ? ` ${attributes}` : ''}>`;

  if (VOID_HTML_ELEMENTS.has(tagName)) return openingTag;

  return `${openingTag}${joinChildren(props.children)}</${tagName}>`;
};

/**
 * Renders an HTML string with the given components, as `renderHTML` of
 * `react-intlayer` does, without a global provider.
 *
 * Each component receives the attributes of its tag and its inner HTML as
 * `children`, and returns HTML. Standard tags are kept; a custom tag without a
 * component renders its content alone.
 *
 * @example
 * ```ts
 * element.innerHTML = renderHTML('<p>Hi <Badge>new</Badge></p>', {
 *   components: { Badge: ({ children }) => `<span class="badge">${children}</span>` },
 * });
 * ```
 */
export const renderHTML = (
  content: string,
  { components = {} }: RenderHTMLProps = {}
): string => {
  const userComponents = Object.fromEntries(
    Object.entries(components)
      .filter(([, component]) => typeof component === 'function')
      .map(([tagName, component]) => [
        tagName,
        // `key` identifies elements for React: not a prop, as in React
        ({ key: _key, ...props }: ComponentProps) =>
          (component as StringComponent)({
            ...props,
            children: joinChildren(props.children),
          }),
      ])
  );

  // Standard lowercase tags are serialized lazily, without a list of them
  const resolvedComponents = new Proxy(userComponents, {
    get: (target, property) => {
      if (typeof property !== 'string') return undefined;
      if (property in target) return target[property];
      if (/^[a-z][a-z0-9]*$/.test(property)) {
        return (props: ComponentProps) => renderStandardTag(property, props);
      }

      return undefined;
    },
  });

  const result = getHTML(content, resolvedComponents, {
    // The output is parsed by the browser: entities stay escaped
    decodeEntities: false,
  });

  return Array.isArray(result) ? result.join('') : String(result ?? '');
};
