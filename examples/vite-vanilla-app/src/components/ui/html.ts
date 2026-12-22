/**
 * HTML templating of the showcase: every view is a function that returns
 * `SafeHtml`. The same functions pre-render the pages at build time (Node) and
 * update regions of the page in the browser.
 */

/** HTML that can be inserted as is: built by `html`, or trusted by `unsafeHtml`. */
export type SafeHtml = { readonly __html: string };

/**
 * A content node of `useIntlayer`: `toHTML()` is its HTML (escaped text, or the
 * rendered Markdown / HTML), editable inside the visual editor.
 */
type ContentNodeValue = {
  readonly value: string | number | boolean | null | undefined;
  toHTML: () => string;
};

/** What a `${}` of an `html` template accepts. */
export type HtmlValue =
  | SafeHtml
  | ContentNodeValue
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly HtmlValue[];

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapes a text for an HTML text node or a quoted attribute. */
export const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character] ?? character);

const isSafeHtml = (value: object): value is SafeHtml => '__html' in value;

/** HTML of a content node; `isInsideTag` for an attribute value. */
const renderContentNode = (
  node: ContentNodeValue,
  isInsideTag: boolean
): string =>
  isInsideTag ? escapeHtml(String(node.value ?? '')) : node.toHTML();

const toHtmlString = (value: HtmlValue, isInsideTag: boolean): string => {
  if (value === null || value === undefined || value === false) return '';
  if (Array.isArray(value)) {
    return value.map((item) => toHtmlString(item, isInsideTag)).join('');
  }
  if (typeof value === 'object') {
    if (isSafeHtml(value)) return value.__html;

    return renderContentNode(value as ContentNodeValue, isInsideTag);
  }

  return escapeHtml(String(value));
};

/** Whether the HTML written so far ends inside a tag, in its attributes. */
const endsInsideTag = (htmlSoFar: string): boolean =>
  htmlSoFar.lastIndexOf('<') > htmlSoFar.lastIndexOf('>');

/**
 * Tagged template that escapes every interpolated value, except `SafeHtml`.
 * Arrays are joined, `null`, `undefined` and `false` render nothing. Content
 * nodes render their `toHTML()`, or their `.value` in an attribute.
 *
 * @example
 * html`<p class="${className}">${content.title}</p>`
 */
export const html = (
  strings: TemplateStringsArray,
  ...values: HtmlValue[]
): SafeHtml => ({
  __html: strings.reduce(
    (result, string, index) =>
      result + toHtmlString(values[index - 1], endsInsideTag(result)) + string
  ),
});

/** Trusts an HTML string, such as the output of the Markdown compiler. */
export const unsafeHtml = (trustedHtml: string): SafeHtml => ({
  __html: trustedHtml,
});

/** Joins the truthy class names. */
export const cn = (...classNames: (string | false | null | undefined)[]) =>
  classNames.filter(Boolean).join(' ');
