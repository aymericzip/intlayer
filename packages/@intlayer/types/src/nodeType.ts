export const TRANSLATION = 'translation' as const;
export const ENUMERATION = 'enumeration' as const;
export const PLURAL = 'plural' as const;
export const CONDITION = 'condition' as const;
export const INSERTION = 'insertion' as const;
export const FILE = 'file' as const;
export const OBJECT = 'object' as const;
export const ARRAY = 'array' as const;
export const NESTED = 'nested' as const;
export const REACT_NODE = 'reactNode' as const;
export const PREACT_NODE = 'preactNode' as const;
export const SOLID_NODE = 'solidNode' as const;
export const MARKDOWN = 'markdown' as const;
export const HTML = 'html' as const;
export const TEXT = 'text' as const;
export const NUMBER = 'number' as const;
export const BOOLEAN = 'boolean' as const;
export const GENDER = 'gender' as const;
export const SELECT = 'select' as const;
export const NULL = 'null' as const;
export const UNKNOWN = 'unknown' as const;

/**
 * NodeType strings that correspond to plugins that can be conditionally
 * removed from the bundle when unused.
 */
export const PLUGIN_NODE_TYPES: readonly [
  typeof TRANSLATION,
  typeof ENUMERATION,
  typeof PLURAL,
  typeof CONDITION,
  typeof INSERTION,
  typeof GENDER,
  typeof SELECT,
  typeof NESTED,
  typeof FILE,
  typeof MARKDOWN,
  typeof HTML,
  typeof REACT_NODE,
  typeof PREACT_NODE,
  typeof SOLID_NODE,
] = [
  TRANSLATION,
  ENUMERATION,
  PLURAL,
  CONDITION,
  INSERTION,
  GENDER,
  SELECT,
  NESTED,
  FILE,
  MARKDOWN,
  HTML,
  REACT_NODE,
  PREACT_NODE,
  SOLID_NODE,
] as const;

export type NodeType =
  | typeof TRANSLATION
  | typeof ENUMERATION
  | typeof PLURAL
  | typeof CONDITION
  | typeof INSERTION
  | typeof FILE
  | typeof OBJECT
  | typeof ARRAY
  | typeof NESTED
  | typeof REACT_NODE
  | typeof PREACT_NODE
  | typeof SOLID_NODE
  | typeof MARKDOWN
  | typeof HTML
  | typeof TEXT
  | typeof NUMBER
  | typeof BOOLEAN
  | typeof GENDER
  | typeof SELECT
  | typeof NULL
  | typeof UNKNOWN;

/** ---------------------------------------------
 * `$` SYNTAX
 *
 * A content node is serialized as an object holding exactly one node key
 * (`{ "$t": { "en": "Hi" } }`), next to its `$`-prefixed attributes
 * (`$variable`, `$fields`…). The {@link NodeType} constants stay the internal
 * identifiers (key paths, plugin ids, `INTLAYER_NODE_TYPE_*` flags): only the
 * serialized shape uses the keys below.
 * --------------------------------------------- */

/** Prefix of every key of the syntax: node keys and node attributes. */
export const NODE_KEY_PREFIX = '$' as const;

/** Prefix of a content field whose name starts with `$`: `$$price` is the field `$price`. */
export const ESCAPED_FIELD_PREFIX = '$$' as const;

/** Node types serialized as a content node (the others are plain values). */
export type ContentNodeType = (typeof PLUGIN_NODE_TYPES)[number];

/** Serialized key of each content node type. */
export type NodeKeys = {
  [TRANSLATION]: '$t';
  [ENUMERATION]: '$enu';
  [CONDITION]: '$cond';
  [INSERTION]: '$insert';
  [MARKDOWN]: '$md';
  [HTML]: '$html';
  [FILE]: '$file';
  [NESTED]: '$nest';
  [PLURAL]: '$plural';
  [SELECT]: '$select';
  [GENDER]: '$gender';
  [REACT_NODE]: '$react';
  [PREACT_NODE]: '$preact';
  [SOLID_NODE]: '$solid';
};

/** Serialized key of each content node type. */
export const NODE_KEYS: NodeKeys = {
  [TRANSLATION]: '$t',
  [ENUMERATION]: '$enu',
  [CONDITION]: '$cond',
  [INSERTION]: '$insert',
  [MARKDOWN]: '$md',
  [HTML]: '$html',
  [FILE]: '$file',
  [NESTED]: '$nest',
  [PLURAL]: '$plural',
  [SELECT]: '$select',
  [GENDER]: '$gender',
  [REACT_NODE]: '$react',
  [PREACT_NODE]: '$preact',
  [SOLID_NODE]: '$solid',
};

/** Serialized key of a content node type: `NodeKey<'translation'>` is `'$t'`. */
export type NodeKey<T extends ContentNodeType = ContentNodeType> = NodeKeys[T];

/** Content node type of each serialized key. */
export type NodeTypesByKey = {
  [T in ContentNodeType as NodeKeys[T]]: T;
};

/** Content node type of each serialized key. */
export const NODE_TYPES_BY_KEY: NodeTypesByKey = {
  $t: TRANSLATION,
  $enu: ENUMERATION,
  $cond: CONDITION,
  $insert: INSERTION,
  $md: MARKDOWN,
  $html: HTML,
  $file: FILE,
  $nest: NESTED,
  $plural: PLURAL,
  $select: SELECT,
  $gender: GENDER,
  $react: REACT_NODE,
  $preact: PREACT_NODE,
  $solid: SOLID_NODE,
};

/** Content node type of a serialized key: `NodeTypeOfKey<'$t'>` is `'translation'`. */
export type NodeTypeOfKey<K extends NodeKey> = NodeTypesByKey[K];

/** Serialized key of each node attribute. */
export type NodeAttributeKeys = {
  /** Value a `$plural` or a `$select` selects on. Written by the author. */
  variable: '$variable';
  /** Path read in the dictionary of a `$nest`. Written by the author. */
  path: '$path';
  /** Fields of an `$insert`. Computed. */
  fields: '$fields';
  /** Front matter of a `$md`. Computed. */
  metadata: '$metadata';
  /** Components of a `$md` or an `$html`. Computed. */
  tags: '$tags';
  /** Content read from disk by a `$file`. Computed. */
  content: '$content';
  /** Path of a `$file` from the base directory. Computed. */
  fixedPath: '$fixedPath';
};

/** Serialized key of each node attribute. */
export const NODE_ATTRIBUTE_KEYS: NodeAttributeKeys = {
  variable: '$variable',
  path: '$path',
  fields: '$fields',
  metadata: '$metadata',
  tags: '$tags',
  content: '$content',
  fixedPath: '$fixedPath',
};

/** Name of a node attribute, unprefixed: `'variable'`. */
export type NodeAttributeName = keyof NodeAttributeKeys;

/** Serialized key of a node attribute: `'$variable'`. */
export type NodeAttributeKey = NodeAttributeKeys[NodeAttributeName];

/** Attributes each node type accepts. A node type left out takes none. */
export const NODE_ATTRIBUTES: Partial<
  Record<ContentNodeType, readonly NodeAttributeName[]>
> = {
  [PLURAL]: ['variable'],
  [SELECT]: ['variable'],
  [NESTED]: ['path'],
  [INSERTION]: ['fields'],
  [MARKDOWN]: ['metadata', 'tags'],
  [HTML]: ['tags'],
  [FILE]: ['content', 'fixedPath'],
};

/**
 * Attributes computed by the node functions or the build. They are kept in
 * dictionaries but never written to declaration files.
 */
export const COMPUTED_NODE_ATTRIBUTES: readonly NodeAttributeName[] = [
  'fields',
  'metadata',
  'tags',
  'content',
  'fixedPath',
];

type AdditionalAttributesType = {
  [key: string]: unknown;
};

/** Prefixes the keys of an attribute record: `{ variable }` gives `{ $variable }`. */
export type PrefixedAttributes<Attributes> = {
  [
    K in keyof Attributes as K extends string
      ? `${typeof NODE_KEY_PREFIX}${K}`
      : never
  ]: Attributes[K];
};

/**
 * Serialized content node: `{ [NodeKey<T>]: Content }` and its prefixed
 * attributes. `AdditionalAttributes` is declared unprefixed.
 *
 * ```ts
 * TypedNodeModel<'plural', Cases, { variable?: string }>
 * // { $plural: Cases; $variable?: string }
 * ```
 */
export type TypedNodeModel<
  T extends ContentNodeType,
  Content,
  AdditionalAttributes extends AdditionalAttributesType = {},
> = {
  [K in NodeKey<T>]: Content;
} & PrefixedAttributes<AdditionalAttributes>;

/** Any serialized content node, whatever its type. */
export type ContentNodeModel = {
  [T in ContentNodeType]: { [K in NodeKey<T>]: unknown };
}[ContentNodeType];

/**
 * Builds a content node. Attributes are given unprefixed and written
 * prefixed; `undefined` ones are left out.
 *
 * ```ts
 * formatNodeType(PLURAL, { other: 'Items' }, { variable: 'count' });
 * // { $plural: { other: 'Items' }, $variable: 'count' }
 * ```
 */
export const formatNodeType = <
  T extends ContentNodeType,
  Content = unknown,
  AdditionalAttributes extends AdditionalAttributesType = {},
>(
  nodeType: T,
  content: Content,
  additionalAttributes?: AdditionalAttributes
): TypedNodeModel<T, Content, AdditionalAttributes> => {
  const node: Record<string, unknown> = { [NODE_KEYS[nodeType]]: content };

  for (const attributeName in additionalAttributes) {
    const attribute = additionalAttributes[attributeName];

    if (attribute !== undefined) {
      node[`${NODE_KEY_PREFIX}${attributeName}`] = attribute;
    }
  }

  return node as TypedNodeModel<T, Content, AdditionalAttributes>;
};

/** Char code of `$`, compared instead of `startsWith` on hot paths. */
const DOLLAR_CHAR_CODE = 36;

/**
 * Content node type of a value, or `undefined` when it is not a content node
 * (plain object, array, primitive, framework element…).
 *
 * Stops at the first key without `$`: a node holds no plain field. Nodes hold
 * one to three keys, so the cost is that of a property lookup.
 */
export const getContentNodeType = (
  value: unknown
): ContentNodeType | undefined => {
  if (typeof value !== 'object' || value === null) return undefined;

  for (const key in value) {
    if (key.charCodeAt(0) !== DOLLAR_CHAR_CODE) return undefined;

    const nodeType = (NODE_TYPES_BY_KEY as Record<string, ContentNodeType>)[
      key
    ];

    if (nodeType !== undefined) return nodeType;
  }

  return undefined;
};

/** Whether a value is a content node of any type. */
export const isContentNode = (value: unknown): value is ContentNodeModel =>
  getContentNodeType(value) !== undefined;

/**
 * Whether a value is a content node of the given type: a presence test of
 * its key (`'$t' in value`).
 */
export const isNodeOfType = <T extends ContentNodeType>(
  value: unknown,
  nodeType: T
): value is TypedNodeModel<T, unknown> =>
  typeof value === 'object' && value !== null && NODE_KEYS[nodeType] in value;

/** Serialized key of a content node type: `getNodeKey('translation')` is `'$t'`. */
export const getNodeKey = <T extends ContentNodeType>(
  nodeType: T
): NodeKey<T> => NODE_KEYS[nodeType];

/** Content node type of a key, or `undefined` when it is not a node key. */
export const getNodeTypeOfKey = (key: string): ContentNodeType | undefined =>
  Object.hasOwn(NODE_TYPES_BY_KEY, key)
    ? (NODE_TYPES_BY_KEY as Record<string, ContentNodeType>)[key]
    : undefined;

/** Whether a key is a node key (`$t`, `$plural`…). */
export const isNodeKey = (key: string): key is NodeKey =>
  Object.hasOwn(NODE_TYPES_BY_KEY, key);

/** Whether a key is a node attribute key (`$variable`, `$fields`…). */
export const isNodeAttributeKey = (key: string): key is NodeAttributeKey =>
  key.charCodeAt(0) === DOLLAR_CHAR_CODE &&
  Object.hasOwn(NODE_ATTRIBUTE_KEYS, key.slice(NODE_KEY_PREFIX.length));

/** Serialized key of a node attribute: `getNodeAttributeKey('variable')` is `'$variable'`. */
export const getNodeAttributeKey = <Name extends NodeAttributeName>(
  attributeName: Name
): NodeAttributeKeys[Name] => NODE_ATTRIBUTE_KEYS[attributeName];

/** Value a node holds under the key of `T`, or `unknown`. */
export type NodeContent<Node, T extends ContentNodeType> = Node extends {
  [K in NodeKey<T>]: infer Content;
}
  ? Content
  : unknown;

/**
 * Value a content node holds under its key.
 *
 * ```ts
 * getNodeContent(t({ en: 'Hi' }), TRANSLATION); // { en: 'Hi' }
 * ```
 */
export const getNodeContent = <Node extends object, T extends ContentNodeType>(
  node: Node,
  nodeType: T
): NodeContent<Node, T> =>
  (node as Record<string, NodeContent<Node, T>>)[NODE_KEYS[nodeType]]!;

/**
 * Copy of a content node holding another value under its key. Attributes
 * are kept.
 */
export const setNodeContent = <
  Node extends object,
  T extends ContentNodeType,
  Content,
>(
  node: Node,
  nodeType: T,
  content: Content
): Omit<Node, NodeKey<T>> & { [K in NodeKey<T>]: Content } =>
  ({ ...node, [NODE_KEYS[nodeType]]: content }) as Omit<Node, NodeKey<T>> & {
    [K in NodeKey<T>]: Content;
  };

/**
 * Attribute of a content node, read by its unprefixed name.
 *
 * ```ts
 * getNodeAttribute(plural({ other: 'x' }, { variable: 'n' }), 'variable'); // 'n'
 * ```
 */
export const getNodeAttribute = <Value = unknown>(
  node: object,
  attributeName: NodeAttributeName
): Value | undefined =>
  (node as Record<string, Value | undefined>)[
    NODE_ATTRIBUTE_KEYS[attributeName]
  ];

/** Attributes of a content node, unprefixed. */
export const getNodeAttributes = (
  node: object
): Partial<Record<NodeAttributeName, unknown>> => {
  const attributes: Partial<Record<NodeAttributeName, unknown>> = {};

  for (const key in node) {
    if (isNodeAttributeKey(key)) {
      attributes[key.slice(NODE_KEY_PREFIX.length) as NodeAttributeName] = (
        node as Record<string, unknown>
      )[key];
    }
  }

  return attributes;
};

/** Whether a content key is the `$$` escape of a field starting with `$`. */
export const isEscapedFieldKey = (key: string): boolean =>
  key.charCodeAt(0) === DOLLAR_CHAR_CODE &&
  key.charCodeAt(1) === DOLLAR_CHAR_CODE;

/** Content key of a field: `$price` is written `$$price`. */
export const escapeFieldKey = (fieldName: string): string =>
  fieldName.charCodeAt(0) === DOLLAR_CHAR_CODE
    ? `${NODE_KEY_PREFIX}${fieldName}`
    : fieldName;

/** Field name of a content key: `$$price` is the field `$price`. */
export const unescapeFieldKey = (key: string): string =>
  isEscapedFieldKey(key) ? key.slice(NODE_KEY_PREFIX.length) : key;

/** Field name of a content key, at the type level: `UnescapedFieldKey<'$$price'>` is `'$price'`. */
export type UnescapedFieldKey<Key> = Key extends `$$${infer Rest}`
  ? `$${Rest}`
  : Key;
