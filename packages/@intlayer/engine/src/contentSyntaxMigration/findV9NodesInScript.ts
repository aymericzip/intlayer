import { V9_NODE_TYPE_KEY } from '@intlayer/core/messageFormat';
import { NODE_KEYS } from '@intlayer/types/nodeType';

/** A hand-written v9 node of a script declaration. */
export type V9NodeLocation = {
  /** Line of the `nodeType` key, from 1. */
  line: number;
  /** Node type it names (`translation`…). */
  nodeType: string;
};

/**
 * `nodeType: 'translation'` (any quote, the key quoted or not) or
 * `nodeType: NodeTypes.TRANSLATION`.
 */
const V9_NODE_TYPE_PROPERTY_EXPRESSION = new RegExp(
  `["']?\\b${V9_NODE_TYPE_KEY}["']?\\s*:\\s*(?:(["'\`])(?<literal>${Object.keys(NODE_KEYS).join('|')})\\1|(?<constant>\\w+\\.[A-Z][A-Z_]+)\\b)`,
  'g'
);

/**
 * Lists the hand-written v9 nodes (`{ nodeType: 'translation', … }`) of a
 * `.content.ts` / `.js` file. They are reported, never rewritten: the
 * transpiler functions (`t()`, `md()`…) are the way to write them.
 */
export const findV9NodesInScript = (fileContent: string): V9NodeLocation[] =>
  [...fileContent.matchAll(V9_NODE_TYPE_PROPERTY_EXPRESSION)].map((match) => ({
    line: fileContent.slice(0, match.index).split('\n').length,
    nodeType: match.groups?.literal ?? match.groups?.constant ?? '',
  }));
