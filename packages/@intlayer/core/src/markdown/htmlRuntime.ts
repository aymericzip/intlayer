import { VOID_TAG_R } from './constants';
import type { MarkdownRuntime } from './types';

/** Props that are not attributes: the identity of an element and its content. */
const NON_ATTRIBUTE_PROPS = [
  'key',
  'children',
  '_innerHTML',
  'dangerouslySetInnerHTML',
];

/** Attributes whose name differs from the one of their prop. */
const ATTRIBUTE_NAMES: Record<string, string> = {
  className: 'class',
  htmlFor: 'for',
};

/** Writes a style object (`{ fontSize: '2em' }`) as CSS (`font-size:2em`). */
const toStyleText = (style: Record<string, unknown>): string =>
  Object.entries(style)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(
      ([property, value]) =>
        `${property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}:${value}`
    )
    .join(';');

const toAttributes = (props: Record<string, unknown>): string => {
  let attributes = '';

  for (const name in props) {
    let value = props[name];

    if (
      value === undefined ||
      value === null ||
      value === false ||
      NON_ATTRIBUTE_PROPS.includes(name)
    )
      continue;

    if (name === 'style' && typeof value === 'object') {
      value = toStyleText(value as Record<string, unknown>);
      if (!value) continue;
    }

    attributes += ` ${ATTRIBUTE_NAMES[name] ?? name}`;

    if (value !== true) {
      attributes += `="${String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`;
    }
  }

  return attributes;
};

/** `&`, except when it opens an entity the browser decodes. */
const LONE_AMPERSAND_R = /&(?!(?:[a-z][a-z0-9]*|#\d+|#x[\da-f]+);)/gi;

const escapeText = (text: string, isLiteral: boolean): string =>
  text
    .replace(isLiteral ? /&/g : LONE_AMPERSAND_R, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/** Joins rendered children, however nested, into one HTML string. */
export const toHTML = (content: unknown): string => {
  if (!Array.isArray(content)) return String(content ?? '');

  let html = '';

  for (const child of content) html += toHTML(child);

  return html;
};

/**
 * Creates a runtime rendering markdown to an HTML string, for the frameworks
 * that insert HTML rather than elements.
 *
 * @param renderComponent - Renders a component overriding a tag.
 */
export const createHTMLRuntime = (
  renderComponent: (
    component: unknown,
    props: Record<string, any> | null,
    children: unknown[]
  ) => string
): MarkdownRuntime => ({
  createElement: (type, props, ...children) => {
    if (typeof type !== 'string') {
      return renderComponent(type, props, children);
    }

    const openingTag = `<${type}${props ? toAttributes(props) : ''}>`;

    if (VOID_TAG_R.test(type)) return openingTag;

    const content =
      props?._innerHTML ??
      props?.dangerouslySetInnerHTML?.__html ??
      toHTML(children);

    return `${openingTag}${content}</${type}>`;
  },
  escapeText,
  // An HTML string cannot take other props without being parsed again
  cloneElement: (element: unknown) => toHTML(element),
  Fragment: ({ children }: { children?: unknown }) => toHTML(children),
});
