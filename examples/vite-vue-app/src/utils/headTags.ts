/** `<meta>` attributes: a `name` (description, Twitter) or an OG `property`. */
type MetaAttributes = { content: string } & (
  | { name: string }
  | { property: string }
);

/** Attributes of a `<link>`: the canonical URL or a localized alternate. */
type LinkAttributes = { rel: string; href: string; hreflang?: string };

/** One tag of the document `<head>`. */
export type HeadTag =
  | { tag: 'title'; text: string }
  | { tag: 'meta'; attributes: MetaAttributes }
  | { tag: 'link'; attributes: LinkAttributes };

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

/** Escapes a text or an attribute value for HTML. */
const escapeHTML = (value: string): string =>
  value.replace(/[&<>"]/g, (character) => HTML_ESCAPES[character]);

/** Serializes the tags as HTML, for the pre-rendered `<head>`. */
export const renderHeadTags = (tags: HeadTag[]): string =>
  tags
    .map((headTag) => {
      if (headTag.tag === 'title') {
        return `<title>${escapeHTML(headTag.text)}</title>`;
      }

      const attributes = Object.entries(headTag.attributes)
        .map(([name, value]) => `${name}="${escapeHTML(value)}"`)
        .join(' ');

      return `<${headTag.tag} ${attributes} />`;
    })
    .join('\n    ');

/**
 * Every tag a head of the app can hold: the showcase head (canonical,
 * alternates, Open Graph, Twitter) and the 404 head (`robots`).
 */
const MANAGED_HEAD_SELECTOR = [
  'title',
  'meta[name="description"]',
  'meta[name="robots"]',
  'meta[name^="twitter:"]',
  'meta[property^="og:"]',
  'link[rel="canonical"]',
  'link[rel="alternate"][hreflang]',
].join(',');

/** Creates the DOM element of a tag. */
const createHeadElement = (headTag: HeadTag): HTMLElement => {
  const element = document.createElement(headTag.tag);

  if (headTag.tag === 'title') element.textContent = headTag.text;
  else {
    for (const [name, value] of Object.entries(headTag.attributes)) {
      element.setAttribute(name, value);
    }
  }

  return element;
};

/**
 * Replaces the managed tags of `document.head` with the given ones, after a
 * client locale switch or a move to the 404 page. Icons and fonts stay.
 */
export const applyHeadTags = (tags: HeadTag[]): void => {
  for (const element of document.head.querySelectorAll(MANAGED_HEAD_SELECTOR)) {
    element.remove();
  }
  document.head.append(...tags.map(createHeadElement));
};
