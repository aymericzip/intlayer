import type { DictionaryFormat } from '@intlayer/types/dictionary';
import * as NodeTypes from '@intlayer/types/nodeType';
import { isCompositeMessage } from './compositeMessage';
import { getUnexpandedNodes } from './i18next';

/** Content a message syntax cannot express. */
export type UnsupportedContent = {
  /** Path of the field, from the root of the content. */
  path: (string | number)[];
  /** Type of the content: `enumeration`, `condition`, `number`… */
  type: string;
  /** What to write instead. */
  alternative: string;
};

/** Options of `findUnsupportedContent`. */
export type FindUnsupportedContentOptions = {
  /** Whether the library parses the tags of the messages (`<b>…</b>`). */
  hasTagSyntax?: boolean;
  /**
   * Whether a `#` of a plural case can be quoted to be a character (ICU).
   * Lingui cannot. Default: `true`.
   */
  canQuoteHash?: boolean;
};

type ContentNode = Record<string, unknown>;

const USE_CONTENT_FILE =
  'declare it in a `.content` file, with a content rule without `format`';
const USE_WHOLE_MESSAGES =
  'write the whole sentence in each case of the node, instead of around it';
const USE_FALLBACK = 'add a `fallback` case';

/** Internal enumeration keys, set when the node was read from a message. */
const ENUMERATION_MARKER_PREFIX = '__intlayer_';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isContentNode = (value: unknown): value is ContentNode =>
  NodeTypes.isContentNode(value);

/** Content node type of a node known to be one. */
const getNodeType = (node: ContentNode): NodeTypes.ContentNodeType =>
  NodeTypes.getContentNodeType(node)!;

const getCases = (node: ContentNode): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(
      (NodeTypes.getNodeContent(node, getNodeType(node)) ?? {}) as Record<
        string,
        unknown
      >
    ).filter(([, value]) => value !== undefined)
  );

/**
 * Whether the tags of a text can be parsed: each one closed, named by letters
 * and without attributes. A self-closed tag is a text.
 */
const hasValidTags = (text: string): boolean => {
  const openTags: string[] = [];

  for (const [tag, closing, name, rest] of text.matchAll(
    /<(\/?)([a-zA-Z][\w.-]*)(?![\w.-])([^<>]*)>/g
  )) {
    if (tag.endsWith('/>') && !rest?.trim().replace('/', '')) continue;
    if (rest) return false;

    if (!closing) openTags.push(name!);
    else if (openTags.pop() !== name) return false;
  }

  return openTags.length === 0;
};

/** Text of a string, or of a node holding one. */
const getText = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  if (!isContentNode(value)) return undefined;

  const nodeType = getNodeType(value);
  const source = NodeTypes.getNodeContent(value, nodeType);

  return [NodeTypes.INSERTION, NodeTypes.HTML, NodeTypes.MARKDOWN].includes(
    nodeType as never
  ) && typeof source === 'string'
    ? source
    : undefined;
};

/** Reason why the cases of an enumeration cannot be written. */
const getEnumerationAlternative = (
  node: ContentNode,
  format: DictionaryFormat
): string | undefined => {
  const keys = Object.keys(getCases(node));

  // Read from a message: its keys are the ones of the source
  if (keys.some((key) => key.startsWith(ENUMERATION_MARKER_PREFIX))) return;

  if (!keys.includes('fallback')) return USE_FALLBACK;

  const exactKeys = keys.filter((key) => key !== 'fallback');

  if (exactKeys.some((key) => !/^\d+$/.test(key))) {
    return `use exact numbers only, or ${USE_CONTENT_FILE}`;
  }

  if (format !== 'vue-i18n') return;

  const isPositional = ['', '1', '0,1'].includes(exactKeys.sort().join());

  return isPositional
    ? undefined
    : `vue-i18n choices are \`one | other\` or \`zero | one | other\`: keep the cases \`0\`, \`1\` and \`fallback\`, or ${USE_CONTENT_FILE}`;
};

const getPluralAlternative = (
  node: ContentNode,
  format: DictionaryFormat
): string | undefined => {
  const categories = Object.keys(getCases(node));

  if (!categories.includes('other')) return 'add an `other` case';
  if (format !== 'vue-i18n') return;

  return ['other', 'one,other', 'one,other,zero'].includes(
    categories.sort().join()
  )
    ? undefined
    : `vue-i18n choices are \`one | other\` or \`zero | one | other\`: drop the other categories, or ${USE_CONTENT_FILE}`;
};

/** What to write instead of a node, when the syntax has no equivalent. */
const getAlternative = (
  node: ContentNode,
  format: DictionaryFormat,
  { hasTagSyntax = false }: FindUnsupportedContentOptions
): string | undefined => {
  switch (getNodeType(node)) {
    case NodeTypes.INSERTION:
    case NodeTypes.MARKDOWN:
    case NodeTypes.FILE:
      return;
    case NodeTypes.HTML: {
      const source = node[NodeTypes.NODE_KEYS[NodeTypes.HTML]];

      return hasTagSyntax && typeof source === 'string' && !hasValidTags(source)
        ? 'use closed tags without attributes (`<link>…</link>`), and set the attributes where the message is rendered'
        : undefined;
    }
    case NodeTypes.PLURAL:
      return format === 'po'
        ? USE_CONTENT_FILE
        : getPluralAlternative(node, format);
    case NodeTypes.ENUMERATION:
      if (format === 'po') return USE_CONTENT_FILE;
      if (format === 'i18next') {
        return `use a \`plural\` on \`count\`, or ${USE_CONTENT_FILE}`;
      }
      return getEnumerationAlternative(node, format);
    case NodeTypes.GENDER:
    case NodeTypes.SELECT:
      if (format === 'vue-i18n') {
        return 'declare one message per case, read by its key';
      }
      if (format === 'po') return USE_CONTENT_FILE;

      return format === 'icu' && !('fallback' in getCases(node))
        ? USE_FALLBACK
        : undefined;
    case NodeTypes.CONDITION:
      return `use a \`select\`, or ${USE_CONTENT_FILE}`;
    case NodeTypes.NESTED:
      return format === 'i18next'
        ? NodeTypes.getNodeAttribute(node, 'path')
          ? undefined
          : 'give the `path` of a message'
        : `repeat the message, or ${USE_CONTENT_FILE}`;
    default:
      return USE_CONTENT_FILE;
  }
};

/**
 * Lists what the library of a message syntax would not read in a content of a
 * single locale, with the way to fix it.
 *
 * @param content - Content without translation nodes.
 */
export const findUnsupportedContent = (
  content: unknown,
  format: DictionaryFormat,
  options: FindUnsupportedContentOptions = {}
): UnsupportedContent[] => {
  if (format === 'intlayer') return [];

  // Plurals and contexts are key suffixes in i18next: the ones left as nodes
  // would be displayed as raw text
  const unexpandedNodes: ReadonlySet<unknown> =
    format === 'i18next' ? getUnexpandedNodes(content) : new Set();

  const findInContent = (
    value: unknown,
    path: (string | number)[],
    isPluralCase = false
  ): UnsupportedContent[] => {
    if (value === null || value === undefined) return [];

    const text = getText(value);

    if (isPluralCase && options.canQuoteHash === false && text?.includes('#')) {
      return [
        {
          path,
          type: 'text',
          alternative:
            'the library reads `#` in a plural case as the number: move it out of the plural, or into a variable',
        },
      ];
    }

    if (typeof value === 'string') return [];

    if (Array.isArray(value)) {
      const isUnsupportedMessage =
        format !== 'icu' && isCompositeMessage(value);

      return isUnsupportedMessage
        ? [{ path, type: 'composite', alternative: USE_WHOLE_MESSAGES }]
        : value.flatMap((item, index) => findInContent(item, [...path, index]));
    }

    if (isContentNode(value)) {
      const nodeType = getNodeType(value);
      const alternative =
        getAlternative(value, format, options) ??
        (unexpandedNodes.has(value)
          ? `i18next reads plurals on \`count\` and contexts from the suffix of a key: hold it in a field of its own, on \`count\`, or ${USE_CONTENT_FILE}`
          : undefined);

      if (alternative) return [{ path, type: nodeType, alternative }];

      return isRecord(NodeTypes.getNodeContent(value, nodeType))
        ? Object.entries(getCases(value))
            .filter(([key]) => !key.startsWith(ENUMERATION_MARKER_PREFIX))
            .flatMap(([key, item]) =>
              findInContent(
                item,
                [...path, key],
                nodeType === NodeTypes.PLURAL ||
                  nodeType === NodeTypes.ENUMERATION
              )
            )
        : [];
    }

    if (isRecord(value)) {
      return Object.entries(value).flatMap(([key, item]) =>
        findInContent(item, [...path, key])
      );
    }

    // i18next displays numbers and booleans, the others expect a text
    return format === 'i18next'
      ? []
      : [{ path, type: typeof value, alternative: 'write it as a text' }];
  };

  return findInContent(content, []);
};

/**
 * Syntax found in a text that the format has no way to escape: i18next always
 * reads `{{…}}` and `$t(…)`.
 *
 * @param text - Text shown as is, without any variable.
 */
export const getUnescapableSyntax = (
  text: string,
  format: DictionaryFormat
): string | undefined =>
  format === 'i18next' ? /\{\{|\$t\(/.exec(text)?.[0] : undefined;
