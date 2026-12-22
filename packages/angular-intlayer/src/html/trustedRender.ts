import { InjectionToken } from '@angular/core';
import { getHTML } from '@intlayer/core/interpreter';
import { HTML_TAGS, VOID_HTML_ELEMENTS } from '@intlayer/core/transpiler';
import { getTrustedRenderer } from './trustedNode';

/** Props of an HTML component: the attributes of its tag and its content. */
export type IntlayerHTMLComponentProps = Record<string, unknown> & {
  /** Rendered content of the tag, as HTML. */
  children: string;
};

/**
 * Component of an HTML or Markdown node, such as `<Callout>`: takes the
 * attributes and content of its tag, returns HTML. Its output is trusted, so
 * escape the attribute values it writes.
 */
export type IntlayerHTMLComponent = (
  props: IntlayerHTMLComponentProps
) => string;

/** Components by tag name: `{ Callout: ({ children }) => '<aside>…</aside>' }`. */
export type IntlayerHTMLComponents = Record<string, IntlayerHTMLComponent>;

/** Components `useTrustedHTML` renders the tags of `html()` nodes with. */
export const INTLAYER_HTML_COMPONENTS_TOKEN =
  new InjectionToken<IntlayerHTMLComponents>('intlayerHTMLComponents');

/** Components `useTrustedHTML` renders the tags of `md()` nodes with. */
export const INTLAYER_MARKDOWN_COMPONENTS_TOKEN =
  new InjectionToken<IntlayerHTMLComponents>('intlayerMarkdownComponents');

/**
 * Registers the components of the custom tags of `html()` nodes (`<Badge>`),
 * for `useTrustedHTML`.
 *
 * @example
 * ```ts
 * providers: [provideIntlayerHTMLComponents({ Badge: ({ children }) => `<span class="badge">${children}</span>` })]
 * ```
 */
export const provideIntlayerHTMLComponents = (
  components: IntlayerHTMLComponents
) => ({ provide: INTLAYER_HTML_COMPONENTS_TOKEN, useValue: components });

/**
 * Registers the components of the custom tags of `md()` nodes (`<Callout>`),
 * for `useTrustedHTML`.
 */
export const provideIntlayerMarkdownComponents = (
  components: IntlayerHTMLComponents
) => ({ provide: INTLAYER_MARKDOWN_COMPONENTS_TOKEN, useValue: components });

/** Tags dropped with their content: they run code or load documents. */
const BLOCKED_TAGS = new Set([
  'base',
  'embed',
  'frame',
  'frameset',
  'iframe',
  'link',
  'meta',
  'noscript',
  'object',
  'script',
  'style',
  'template',
]);

/** Attributes holding a URL, checked for scripting schemes. */
const URL_ATTRIBUTES = new Set([
  'action',
  'formaction',
  'href',
  'poster',
  'src',
  'xlink:href',
]);

const ATTRIBUTE_NAME_PATTERN = /^[a-zA-Z_:][\w:.-]*$/;
const SCRIPT_URL_PATTERN = /^\s*(javascript|vbscript|data(?!:image\/))\s*:/i;
const SCRIPT_STYLE_PATTERN = /expression\s*\(|javascript\s*:/i;

/** Whether an attribute can be written: no event handler, no script URL. */
const isSafeAttribute = (name: string, value: unknown): boolean => {
  if (value === undefined || value === null || value === false) return false;
  if (!ATTRIBUTE_NAME_PATTERN.test(name) || /^on/i.test(name)) return false;

  const text = String(value);

  if (URL_ATTRIBUTES.has(name.toLowerCase())) {
    return !SCRIPT_URL_PATTERN.test(text);
  }

  return name.toLowerCase() !== 'style' || !SCRIPT_STYLE_PATTERN.test(text);
};

/** Joins rendered children: a string or nested arrays of strings. */
const childrenToHtml = (children: unknown): string =>
  Array.isArray(children)
    ? children.map(childrenToHtml).join('')
    : String(children ?? '');

/** Merges extra attributes into a tag's own, joining their classes. */
const mergeAttributes = (
  attributes: Record<string, unknown>,
  extraAttributes: Record<string, unknown> | undefined
): Record<string, unknown> => {
  if (!extraAttributes) return attributes;

  const merged = { ...attributes, ...extraAttributes };
  const ownClass = attributes.class ?? attributes.className;
  const extraClass = extraAttributes.class ?? extraAttributes.className;

  if (ownClass && extraClass) merged.class = `${ownClass} ${extraClass}`;
  delete merged.className;

  return merged;
};

/** Renders a tag as HTML, with its safe attributes only. */
const createTagComponent =
  (tagName: string, extraAttributes?: Record<string, unknown>) =>
  ({ children, key: _key, ...attributes }: Record<string, unknown>): string => {
    const attributesHtml = Object.entries(
      mergeAttributes(attributes, extraAttributes)
    )
      .filter(([name, value]) => isSafeAttribute(name, value))
      .map(([name, value]) => {
        const attributeName = name === 'className' ? 'class' : name;

        return value === true
          ? ` ${attributeName}`
          : ` ${attributeName}="${String(value).replaceAll('"', '&quot;')}"`;
      })
      .join('');

    return VOID_HTML_ELEMENTS.has(tagName)
      ? `<${tagName}${attributesHtml}>`
      : `<${tagName}${attributesHtml}>${childrenToHtml(children)}</${tagName}>`;
  };

/** Tags dropped with their content. */
const dropTag = (): string => '';

/** Components of the standard tags, built once. */
const standardTagComponents: Record<
  string,
  (props: Record<string, unknown>) => string
> = Object.fromEntries([
  ...HTML_TAGS.map((tagName) => [tagName, createTagComponent(tagName)]),
  ...[...BLOCKED_TAGS].map((tagName) => [tagName, dropTag]),
]);

/** Options of {@link renderTrustedHTML}. */
export type RenderTrustedHTMLOptions = {
  /** Components of custom tags, such as `<Callout>`. */
  components?: IntlayerHTMLComponents;
  /** Attributes merged into tags by name (`.use()`); custom tags listed are kept. */
  attributeOverrides?: Record<string, Record<string, unknown> | undefined>;
};

/**
 * Renders Intlayer HTML as safe HTML: standard tags with their attributes,
 * minus event handlers and script URLs; custom tags through `components`.
 * Scripts, styles and frames are dropped; any other tag keeps its content
 * only, as the React renderer does for a tag without a component.
 *
 * @param source - HTML, as written in the content or compiled from Markdown.
 * @param options - Components and attribute overrides.
 */
export const renderTrustedHTML = (
  source: string,
  { components = {}, attributeOverrides = {} }: RenderTrustedHTMLOptions = {}
): string => {
  const tagComponents: Record<
    string,
    (props: Record<string, unknown>) => string
  > = { ...standardTagComponents };

  for (const [tagName, overrides] of Object.entries(attributeOverrides)) {
    if (!overrides) continue;

    const standardTagName = tagName.toLowerCase();

    tagComponents[tagName] = BLOCKED_TAGS.has(standardTagName)
      ? dropTag
      : // A custom tag styled through `.use()` stays an element
        createTagComponent(standardTagName, overrides);
  }

  for (const [tagName, component] of Object.entries(components)) {
    tagComponents[tagName] = ({ children, key: _key, ...attributes }) =>
      component({
        ...mergeAttributes(attributes, attributeOverrides[tagName]),
        children: childrenToHtml(children),
      });
  }

  return childrenToHtml(
    // The browser parses the result: entities stay as written
    getHTML(source, tagComponents, { decodeEntities: false })
  );
};

/** Components of the custom tags, by kind of node. */
export type TrustedNodeComponents = {
  html?: IntlayerHTMLComponents | null;
  markdown?: IntlayerHTMLComponents | null;
};

/**
 * Renders an Intlayer `html()` or `md()` node as safe HTML, with the
 * components of its kind. Any other value is not trusted: `undefined`.
 *
 * @param node - A node read from `useIntlayer`.
 * @param components - Components of the custom tags, by kind of node.
 */
export const renderTrustedNode = (
  node: unknown,
  components: TrustedNodeComponents = {}
): string | undefined => {
  const trustedRenderer = getTrustedRenderer(node);

  if (!trustedRenderer) return undefined;

  return renderTrustedHTML(trustedRenderer.source(), {
    components: components[trustedRenderer.kind] ?? {},
    attributeOverrides: trustedRenderer.attributeOverrides,
  });
};
