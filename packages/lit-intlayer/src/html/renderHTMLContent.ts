import { getHTML } from '@intlayer/core/interpreter';
import type { TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { html as staticHTML, unsafeStatic } from 'lit/static-html.js';
import { createLitHTMLNode } from '../litHTMLNode';
import type { HTMLComponents, LitHTMLComponent } from './types';

/** Elements without closing tag nor children. */
const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

/** Standard tags rendered when no component overrides them. */
const STANDARD_TAG_PATTERN = /^[a-z][a-z0-9]*$/;

/** Attribute names safe to write into a template. */
const ATTRIBUTE_NAME_PATTERN = /^[a-zA-Z_][-a-zA-Z0-9_:.]*$/;

const escapeAttribute = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/**
 * Turns rendered HTML into Lit values: strings are HTML source, rendered as
 * HTML rather than text.
 */
export const toLitValue = (value: unknown): unknown =>
  typeof value === 'string'
    ? unsafeHTML(value)
    : Array.isArray(value)
      ? value.map(toLitValue)
      : value;

/**
 * Renders a standard tag. Children that are all HTML strings give an HTML
 * string; otherwise (a component returned a template) a Lit template.
 */
const renderStandardTag = (
  tagName: string,
  { children, key: _key, ...attributes }: Record<string, unknown>
): string | TemplateResult => {
  const childList = [children ?? []].flat(Infinity);
  const attributeEntries = Object.entries(attributes).filter(
    ([name, value]) =>
      ATTRIBUTE_NAME_PATTERN.test(name) &&
      value !== undefined &&
      value !== null &&
      value !== false
  );
  const isVoid = VOID_ELEMENTS.has(tagName);

  if (childList.every((child) => typeof child === 'string')) {
    const attributesHTML = attributeEntries
      .map(([name, value]) =>
        value === true
          ? ` ${name}`
          : ` ${name}="${escapeAttribute(String(value))}"`
      )
      .join('');

    return isVoid
      ? `<${tagName}${attributesHTML}>`
      : `<${tagName}${attributesHTML}>${childList.join('')}</${tagName}>`;
  }

  // One template per tag and set of attribute names: the values are bindings
  const strings: string[] = ['<'];
  const values: unknown[] = [unsafeStatic(tagName)];

  for (const [name, value] of attributeEntries) {
    strings.push(` ${name}=`);
    values.push(value === true ? '' : String(value));
  }

  strings.push('>');

  if (!isVoid) {
    values.push(childList.map(toLitValue), unsafeStatic(tagName));
    strings.push('</', '>');
  }

  return staticHTML(
    strings as unknown as TemplateStringsArray,
    ...values
  ) as TemplateResult;
};

/**
 * Gives a user component its children as Lit values that also coerce to their
 * HTML source: a template component renders them, an HTML string component
 * interpolates them.
 */
const wrapComponent =
  (component: LitHTMLComponent) =>
  ({ children, ...props }: Record<string, unknown>): unknown =>
    component({
      ...props,
      children: Array.isArray(children)
        ? children.map((child) =>
            typeof child === 'string' ? createLitHTMLNode(child, child) : child
          )
        : children,
    });

/**
 * Renders an HTML string with components, like `react-intlayer`: the given
 * components replace their tags (custom ones such as `<Badge>` included),
 * the other lowercase tags render as is, and unknown tags keep their content.
 *
 * Components return a Lit template, or an HTML string. Without templates the
 * result is an HTML string, else a Lit value (see {@link toLitValue}).
 *
 * @param source - The HTML string.
 * @param components - Components by tag name.
 * @returns An HTML string, or a Lit value when a component returns a template.
 */
export const renderHTMLContent = (
  source: string,
  components: HTMLComponents<'permissive', {}> = {}
): unknown => {
  const wrappedComponents: Record<
    string,
    (props: Record<string, unknown>) => unknown
  > = Object.fromEntries(
    Object.entries(components)
      .filter(([, component]) => typeof component === 'function')
      .map(([tagName, component]) => [
        tagName,
        wrapComponent(component as LitHTMLComponent),
      ])
  );

  // Standard tags are resolved lazily, without a hardcoded list
  const resolvedComponents = new Proxy(wrappedComponents, {
    get: (target, property) => {
      if (typeof property !== 'string') return undefined;
      if (property in target) return target[property];
      if (STANDARD_TAG_PATTERN.test(property)) {
        return (props: Record<string, unknown>) =>
          renderStandardTag(property, props);
      }
      return undefined;
    },
  });

  const rendered = getHTML(source, resolvedComponents, {
    // Text stays HTML source: the browser parses it
    decodeEntities: false,
  });

  const parts = [rendered].flat(Infinity);

  return parts.every((part) => typeof part === 'string')
    ? parts.join('')
    : rendered;
};

/**
 * {@link renderHTMLContent} as HTML: the HTML string result, or the source of
 * the parts a template component rendered.
 */
export const renderHTMLContentToString = (
  source: string,
  components?: HTMLComponents<'permissive', {}>
): string => {
  const rendered = renderHTMLContent(source, components);

  return typeof rendered === 'string'
    ? rendered
    : [rendered].flat(Infinity).map(String).join('');
};
