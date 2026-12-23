import * as NodeTypes from '@intlayer/types/nodeType';
import { deepTransformNode, type Plugins } from '../interpreter';

/** What the message converters share: their nodes, their tags, their keys. */

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

/**
 * An HTML-like tag (`<strong>`, `<1>`), rendered through an `html` node. One
 * character then `[^<>]*`, so that an unclosed `<` stays linear to reject.
 */
export const HTML_TAG_PATTERN = /<[a-zA-Z0-9-][^<>]*>/;

/** Enumeration keys that hold how a message was written, and not a case. */
export const ENUMERATION_METADATA_KEYS: readonly string[] = [
  '__intlayer_icu_var',
  '__intlayer_icu_ordinal',
  '__intlayer_vue_i18n_var',
];

/** Cases of a branching node as written: no metadata, nothing `undefined`. */
export const getNodeCases = (cases: unknown): [string, unknown][] =>
  Object.entries((cases ?? {}) as Record<string, unknown>).filter(
    ([key, value]) =>
      value !== undefined && !ENUMERATION_METADATA_KEYS.includes(key)
  );

/** Text of a converted case. A case that is not a message is kept as JSON. */
export const toCaseText = (message: unknown): string =>
  typeof message === 'string' ? message : JSON.stringify(message);

/** Whether a `$` starts a key without being the escape of a field. */
const isUnescapedKey = (key: string): boolean =>
  NodeTypes.escapeFieldKey(key) !== key && !NodeTypes.isEscapedFieldKey(key);

/**
 * Escapes the keys starting with `$`: in a message file `$price` is a name,
 * while Intlayer content reserves it for the nodes and writes `$$price`.
 */
const escapeKeysPlugin: Plugins = {
  id: 'escape-keys',
  canHandle: (node) =>
    typeof node === 'object' &&
    node !== null &&
    !Array.isArray(node) &&
    !NodeTypes.isContentNode(node) &&
    Object.keys(node).some(isUnescapedKey),
  transform: (node, props, next) =>
    next(
      Object.fromEntries(
        Object.entries(node).map(([key, value]) => [
          isUnescapedKey(key) ? NodeTypes.escapeFieldKey(key) : key,
          value,
        ])
      ),
      props
    ),
};

/** Converts every message of a content to Intlayer content. */
export const convertToIntlayer = (
  messages: unknown,
  plugin: Plugins
): JsonValue =>
  deepTransformNode(messages, {
    dictionaryKey: plugin.id,
    keyPath: [],
    plugins: [plugin, escapeKeysPlugin],
    keepEscapedFields: true,
  });

/**
 * Converts Intlayer content to messages, the fields unescaped.
 *
 * @param plugins - Writers of the nodes, the first that handles one winning.
 */
export const convertFromIntlayer = (
  content: unknown,
  plugins: Plugins[]
): JsonValue =>
  deepTransformNode(content, {
    dictionaryKey: 'message-format',
    keyPath: [],
    plugins,
  });
