import { getMarkdownMetadata } from './getMarkdownMetadata';

/**
 * Front matter of a `md()` content node.
 *
 * The build sets `INTLAYER_NODE_TYPE_MARKDOWN_METADATA` to `"false"` when no
 * dictionary has one, which drops the YAML parser from the bundle. Markdown
 * from elsewhere (an API, a file) goes through {@link getMarkdownMetadata}.
 *
 * @param markdown - Markdown source of the node.
 * @returns The parsed front matter, empty without one.
 */
export const getMarkdownNodeMetadata = (
  markdown: string
): Record<string, unknown> =>
  process.env.INTLAYER_NODE_TYPE_MARKDOWN_METADATA === 'false'
    ? {}
    : getMarkdownMetadata(markdown);
