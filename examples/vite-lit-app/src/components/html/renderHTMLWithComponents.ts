import { getHTML } from '@intlayer/core/interpreter';

/** Props of an HTML component: the attributes of its tag and its content. */
export type HTMLStringComponentProps = Record<string, unknown> & {
  /** Rendered content of the tag, as HTML strings. */
  children?: unknown;
};

/** A component of an HTML string: takes the props of a tag, returns HTML. */
export type HTMLStringComponent = (props: HTMLStringComponentProps) => string;

/** Standard tags kept by the renderer. Any other tag keeps only its text. */
const ALLOWED_TAGS = [
  'a',
  'b',
  'blockquote',
  'br',
  'code',
  'em',
  'h1',
  'h2',
  'h3',
  'h4',
  'i',
  'li',
  'ol',
  'p',
  'pre',
  'span',
  'strong',
  'ul',
] as const;

/** Attributes kept on the standard tags. */
const ALLOWED_ATTRIBUTES = new Set(['class', 'href', 'title']);

const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Joins rendered children: a string or a nested array of strings. */
export const childrenToHtml = (children: unknown): string =>
  Array.isArray(children)
    ? children.map(childrenToHtml).join('')
    : String(children ?? '');

/** Renders a standard tag with its allowed attributes. */
const createTagComponent =
  (tagName: string): HTMLStringComponent =>
  ({ children, ...attributes }) => {
    const attributesHtml = Object.entries(attributes)
      .filter(
        ([name, value]) =>
          ALLOWED_ATTRIBUTES.has(name) &&
          typeof value === 'string' &&
          !(name === 'href' && /^\s*javascript:/i.test(value))
      )
      .map(([name, value]) => ` ${name}="${escapeHtml(String(value))}"`)
      .join('');

    return tagName === 'br'
      ? '<br>'
      : `<${tagName}${attributesHtml}>${childrenToHtml(children)}</${tagName}>`;
  };

/** The allowed standard tags, as components returning HTML. */
export const standardTagComponents: Record<string, HTMLStringComponent> =
  Object.fromEntries(
    ALLOWED_TAGS.map((tagName) => [tagName, createTagComponent(tagName)])
  );

/**
 * Renders an HTML string with components, as HTML: the allowed standard
 * tags, plus the given components for custom tags such as `<Badge>`. Other
 * tags, `<script>` included, keep only their text.
 */
export const renderHTMLWithComponents = (
  source: string,
  components: Record<string, HTMLStringComponent>
): string =>
  childrenToHtml(
    getHTML(
      source,
      { ...standardTagComponents, ...components },
      // The browser parses the result as HTML: keep the entities as written
      { decodeEntities: false }
    )
  );
