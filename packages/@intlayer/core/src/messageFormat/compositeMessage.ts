import * as NodeTypes from '@intlayer/types/nodeType';

/** Node types that resolve to one of several branches. */
const BRANCHING_NODE_TYPES: ReadonlySet<unknown> = new Set([
  NodeTypes.ENUMERATION,
  NodeTypes.PLURAL,
  NodeTypes.GENDER,
  NodeTypes.SELECT,
]);

/** Node types holding a text. */
const TEXT_NODE_TYPES: ReadonlySet<unknown> = new Set([
  NodeTypes.INSERTION,
  NodeTypes.HTML,
]);

const getNodeType = NodeTypes.getContentNodeType;

/**
 * Whether an array holds the segments of a single message (`Hello {count,
 * plural, …}` is parsed as `['Hello ', plural(…)]`) rather than a list of
 * messages.
 *
 * A message is split only around a branching node, and the parser merges the
 * texts it reads in a row: an array of texts and insertions, or with two
 * strings side by side, is a list whose items must stay apart.
 *
 * @example
 * isCompositeMessage(['Hello ', plural({ one: '…', other: '…' })]); // true
 * isCompositeMessage(['First', insert('Hello {{name}}')]); // false
 */
export const isCompositeMessage = (items: readonly unknown[]): boolean => {
  const hasOnlyMessageSegments = items.every(
    (item) =>
      typeof item === 'string' ||
      TEXT_NODE_TYPES.has(getNodeType(item)) ||
      BRANCHING_NODE_TYPES.has(getNodeType(item))
  );
  const hasBranchingNode = items.some((item) =>
    BRANCHING_NODE_TYPES.has(getNodeType(item))
  );
  const hasAdjacentStrings = items.some(
    (item, index) =>
      typeof item === 'string' && typeof items[index + 1] === 'string'
  );

  return (
    // The parsers return a single segment as is
    items.length > 1 &&
    hasOnlyMessageSegments &&
    hasBranchingNode &&
    !hasAdjacentStrings
  );
};

/**
 * Whether a value is a node the message syntaxes write as one message: a text,
 * a branching node, or the segments of a message.
 */
export const isMessageNode = (value: unknown): value is object => {
  if (Array.isArray(value)) return isCompositeMessage(value);

  const nodeType = getNodeType(value);

  return (
    nodeType === NodeTypes.MARKDOWN ||
    TEXT_NODE_TYPES.has(nodeType) ||
    BRANCHING_NODE_TYPES.has(nodeType)
  );
};
