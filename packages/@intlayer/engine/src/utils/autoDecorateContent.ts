import { getMarkdownMetadata } from '@intlayer/core/markdown';
import {
  getInsertionValues,
  html,
  type InsertionContent,
  insert,
  md,
} from '@intlayer/core/transpiler';
import * as NodeTypes from '@intlayer/types/nodeType';
import {
  type ContentNodeType,
  getContentNodeType,
  getNodeAttributeKey,
  getNodeContent,
  setNodeContent,
} from '@intlayer/types/nodeType';

/**
 * Check if a string is a markdown string
 */
const isMarkdown = (str: string): boolean => {
  // Check for common markdown indicators
  const patterns = [
    /^\s*---/m, // Front Matter
    /^\s*#+\s/m, // Headers: # Title
    /^\s*[-*+]\s/m, // Unordered lists: - Item or * Item
    /^\s*\d+\.\s/m, // Ordered lists: 1. Item
    /^\s*>\s/m, // Blockquotes: > Quote
    /\[.+\]\(.+\)/, // Links: [text](url)
    /!\[.+\]\(.+\)/, // Images: ![alt](url)
    /`{1,3}.+`{1,3}/, // Code blocks or inline code: `code` or ```code```
    /\*\*.+\*\*/, // Bold: **text**
    /__.+__/, // Bold: __text__
    /<(https?:\/\/[^\s>]+)>/, // Autolinks: <http://...>
  ];

  return patterns.some((pattern) => pattern.test(str));
};

/**
 * Check if a string is an insertion string
 */
const isInsertion = (str: string): boolean =>
  getInsertionValues(str).length > 0;

/**
 * Check if a string is an HTML/JSX string
 * Matches:
 * - <Tag>
 * - </Tag>
 * - <Tag />
 * - <Tag attribute="value">
 * - <Component.SubComponent>
 */
const isHTML = (str: string): boolean => {
  // 1. Matches opening or self-closing tags: <Tag ... > or <Tag ... />
  //    - Must start with < followed by a letter (to avoid math comparisons like a < b)
  //    - Allows alphanumeric, hyphens, and dots (for Namespaced components) in tag name
  //    - Allows attributes until the closing >
  const openTagRegex = /<[a-zA-Z][a-zA-Z0-9\-.]*(\s+[^>]*)?\/?>/;

  // 2. Matches closing tags: </Tag>
  const closeTagRegex = /<\/[a-zA-Z][a-zA-Z0-9\-.]*\s*>/;

  return openTagRegex.test(str) || closeTagRegex.test(str);
};

/** Nodes whose value is never decorated. */
const leafNodeTypes: ReadonlySet<ContentNodeType> = new Set([
  NodeTypes.HTML,
  NodeTypes.MARKDOWN,
  NodeTypes.INSERTION,
  NodeTypes.FILE,
  NodeTypes.NESTED,
  NodeTypes.REACT_NODE,
  NodeTypes.PREACT_NODE,
  NodeTypes.SOLID_NODE,
]);

type AutoTransformationOptions = {
  markdown?: boolean;
  html?: boolean;
  insertion?: boolean;
};

/**
 * Automatically decorate content strings with md() or insert() if they match
 */
export const autoDecorateContent = (
  content: any,
  options: boolean | AutoTransformationOptions = true
): any => {
  if (options === false) {
    return content;
  }

  const {
    markdown = true,
    html: htmlOption = true,
    insertion = true,
  } = typeof options === 'object' ? options : {};

  if (typeof content === 'string') {
    // `html()`/`markdown()` content may itself carry `{{ … }}` placeholders.
    // Wrap the node in `insert()` so it stays callable with the values.
    const withInsertion = <Node>(node: Node): Node | InsertionContent<Node> =>
      insertion && isInsertion(content) ? insert(node) : node;

    if (markdown && isMarkdown(content)) {
      const markdownNode = md(content);

      return withInsertion({
        ...markdownNode,
        [getNodeAttributeKey('metadata')]: getMarkdownMetadata(content),
      });
    }

    if (htmlOption && isHTML(content)) {
      return withInsertion(html(content));
    }

    return withInsertion(content);
  }

  if (Array.isArray(content)) {
    return content.map((item) => autoDecorateContent(item, options));
  }

  if (content && typeof content === 'object') {
    const nodeType = getContentNodeType(content);

    // Already a node
    if (nodeType !== undefined) {
      // A leaf node: its value is not re-decorated
      if (leafNodeTypes.has(nodeType)) {
        return content;
      }

      // A container node (translation, enumeration…): decorate its cases
      return setNodeContent(
        content,
        nodeType,
        autoDecorateContent(getNodeContent(content, nodeType), options)
      );
    }

    // Plain object, recurse into all keys
    const result: Record<string, any> = {};
    for (const key of Object.keys(content)) {
      result[key] = autoDecorateContent(content[key], options);
    }
    return result;
  }

  return content;
};
