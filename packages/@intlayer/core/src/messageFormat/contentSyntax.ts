import type {
  ContentNodeType,
  NodeAttributeName,
} from '@intlayer/types/nodeType';
import {
  COMPUTED_NODE_ATTRIBUTES,
  ESCAPED_FIELD_PREFIX,
  escapeFieldKey,
  getContentNodeType,
  getNodeTypeOfKey,
  INSERTION,
  isEscapedFieldKey,
  isNodeAttributeKey,
  MARKDOWN,
  NESTED,
  NODE_ATTRIBUTE_KEYS,
  NODE_ATTRIBUTES,
  NODE_KEY_PREFIX,
  NODE_KEYS,
  FILE as NODE_TYPE_FILE,
  HTML as NODE_TYPE_HTML,
  unescapeFieldKey,
} from '@intlayer/types/nodeType';
import { html } from '../transpiler/html/html';
import { insert } from '../transpiler/insertion/insertion';

/**
 * Content syntax of v10 (`{ "$t": { … } }`) and its migration from the v9
 * shape (`{ "nodeType": "translation", "translation": { … } }`).
 */

/** Doc of the v10 content syntax, linked by every migration message. */
export const CONTENT_SYNTAX_MIGRATION_DOC_URL =
  'https://intlayer.org/doc/releases/v10#content-nodes-use-the-dollar-syntax';

/** Key holding the type of a v9 content node. */
export const V9_NODE_TYPE_KEY = 'nodeType';

/** Segments of a path in a content: keys and array indexes. */
export type ContentPath = readonly (string | number)[];

/** Path of a value in a content, as written in messages: `content.title.$t.en`. */
export const formatContentPath = (path: ContentPath): string =>
  ['content', ...path]
    .map((segment, index) =>
      typeof segment === 'number'
        ? `[${segment}]`
        : index === 0
          ? segment
          : `.${segment}`
    )
    .join('');

/** A content key or value the syntax refuses, with where it is. */
export class ContentSyntaxError extends Error {
  /** Formatted path: `content.title.$t`. */
  readonly path: string;
  /** Segments of the path, from the content root. */
  readonly segments: ContentPath;

  constructor(message: string, segments: ContentPath) {
    const path = formatContentPath(segments);

    super(`${message} at ${path}`);
    this.name = 'ContentSyntaxError';
    this.path = path;
    this.segments = segments;
  }
}

/** Options shared by the validation and the conversions. */
export type ContentSyntaxOptions = {
  /**
   * Receives each refused key or value. The object holding it is left as
   * written and the rest of the content is handled. Without it, the first
   * error throws.
   */
  onError?: (error: ContentSyntaxError) => void;
};

/** Options of the v9 ↔ v10 conversions. */
export type ContentConversionOptions = ContentSyntaxOptions & {
  /**
   * Leaves out the attributes the node functions compute (`fields`, `tags`,
   * `metadata`, `content`, `fixedPath`). Set it when writing declaration
   * files. Default: `false`.
   */
  omitComputedAttributes?: boolean;
};

type ContentRecord = Record<string, unknown>;

const isPlainObject = (value: unknown): value is ContentRecord =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype ||
    Object.getPrototypeOf(value) === null);

/** Nodes whose value is a string, or a node that produces one. */
const TEXT_NODE_TYPES: ReadonlySet<ContentNodeType> = new Set([
  INSERTION,
  MARKDOWN,
  NODE_TYPE_HTML,
]);

/** Nodes whose value can only be a string. */
const STRING_NODE_TYPES: ReadonlySet<ContentNodeType> = new Set([
  NODE_TYPE_FILE,
  NESTED,
]);

/** Attributes the author writes, whose value is a string. */
const AUTHORED_ATTRIBUTES: ReadonlySet<NodeAttributeName> = new Set([
  'variable',
  'path',
]);

/** Whether a node type takes an attribute. */
const isAttributeOf = (
  nodeType: ContentNodeType,
  attributeName: NodeAttributeName
): boolean => NODE_ATTRIBUTES[nodeType]?.includes(attributeName) ?? false;

/** Unprefixed name of an attribute key: `$variable` gives `variable`. */
const getAttributeName = (attributeKey: string): NodeAttributeName =>
  attributeKey.slice(NODE_KEY_PREFIX.length) as NodeAttributeName;

/** Reason why a value does not fit its node key, or `undefined`. */
const getValueTypeError = (
  nodeType: ContentNodeType,
  value: unknown
): string | undefined => {
  if (STRING_NODE_TYPES.has(nodeType)) {
    return typeof value === 'string' ? undefined : 'expects a string';
  }

  if (TEXT_NODE_TYPES.has(nodeType)) {
    return typeof value === 'string' ||
      typeof value === 'function' ||
      isPlainObject(value)
      ? undefined
      : 'expects a string or a node';
  }

  return isPlainObject(value) ? undefined : 'expects an object of cases';
};

/** Reports an error to `onError`, or throws it. */
const createReporter =
  (onError: ContentSyntaxOptions['onError']) =>
  (error: ContentSyntaxError): void => {
    if (!onError) throw error;

    onError(error);
  };

/** Message of a v9 node met where the v10 syntax is expected. */
const V9_NODE_MESSAGE = `"${V9_NODE_TYPE_KEY}" is the v9 content format: run \`npx intlayer upgrade\` to convert it (${CONTENT_SYNTAX_MIGRATION_DOC_URL})`;

/**
 * Checks a content against the v10 syntax: one node key per object, its
 * attributes beside it, no unknown `$` key, no v9 `nodeType`.
 *
 * @returns Every error found. Each one is also passed to `onError`; without
 * it, the first error throws.
 * @throws {ContentSyntaxError} When a key is refused and no `onError` is given.
 *
 * @example
 * validateContentSyntax({ title: { $t: { en: 'Hi' }, subtitle: 'x' } }, { onError: console.warn });
 * // [ContentSyntaxError: "subtitle" is not an attribute of "$t" at content.title]
 */
export const validateContentSyntax = (
  content: unknown,
  { onError }: ContentSyntaxOptions = {}
): ContentSyntaxError[] => {
  const errors: ContentSyntaxError[] = [];
  const report = createReporter(onError);
  const reportOrThrow = (message: string, path: ContentPath): void => {
    const error = new ContentSyntaxError(message, path);

    errors.push(error);
    report(error);
  };

  const visit = (value: unknown, path: (string | number)[]): void => {
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        visit(item, [...path, index]);
      });
      return;
    }

    if (!isPlainObject(value)) return;

    if (typeof value[V9_NODE_TYPE_KEY] === 'string') {
      reportOrThrow(V9_NODE_MESSAGE, path);
      return;
    }

    const keys = Object.keys(value);
    const nodeKeys = keys.filter((key) => getNodeTypeOfKey(key) !== undefined);

    if (nodeKeys.length > 1) {
      reportOrThrow(
        `"${nodeKeys[0]}" and "${nodeKeys[1]}" cannot share an object: nest one in the other`,
        path
      );
      return;
    }

    const [nodeKey] = nodeKeys;

    if (nodeKey === undefined) {
      for (const key of keys) {
        if (key.startsWith(NODE_KEY_PREFIX) && !isEscapedFieldKey(key)) {
          reportOrThrow(
            isNodeAttributeKey(key)
              ? `"${key}" is a node attribute and needs its node beside it`
              : `Unknown key "${key}": keys starting with "${NODE_KEY_PREFIX}" are reserved (write "${ESCAPED_FIELD_PREFIX}${key.slice(NODE_KEY_PREFIX.length)}" for a field)`,
            path
          );
          continue;
        }

        visit(value[key], [...path, key]);
      }
      return;
    }

    const nodeType = getNodeTypeOfKey(nodeKey)!;
    let isValid = true;

    for (const key of keys) {
      if (key === nodeKey) continue;

      if (!isNodeAttributeKey(key)) {
        reportOrThrow(`"${key}" is not an attribute of "${nodeKey}"`, path);
        isValid = false;
        continue;
      }

      const attributeName = getAttributeName(key);

      if (!isAttributeOf(nodeType, attributeName)) {
        reportOrThrow(`"${key}" is not an attribute of "${nodeKey}"`, path);
        isValid = false;
        continue;
      }

      if (
        AUTHORED_ATTRIBUTES.has(attributeName) &&
        typeof value[key] !== 'string'
      ) {
        reportOrThrow(`"${key}" expects a string`, path);
        isValid = false;
      }
    }

    const valueTypeError = getValueTypeError(nodeType, value[nodeKey]);

    if (valueTypeError) {
      reportOrThrow(`"${nodeKey}" ${valueTypeError}`, path);
      return;
    }

    if (isValid) visit(value[nodeKey], [...path, nodeKey]);
  };

  visit(content, []);

  return errors;
};

/**
 * Whether a content holds a v9 content node (`{ nodeType: 'translation', … }`).
 * The reliable marker of a content to migrate.
 *
 * @example
 * hasV9ContentNodes({ title: { nodeType: 'translation', translation: { en: 'Hi' } } }); // true
 * hasV9ContentNodes({ title: { $t: { en: 'Hi' } } }); // false
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed with its last callers.
 */
export const hasV9ContentNodes = (content: unknown): boolean => {
  const stack: unknown[] = [content];
  const visitedObjects = new Set<object>();

  while (stack.length > 0) {
    const value = stack.pop();

    if (typeof value !== 'object' || value === null) continue;
    if (visitedObjects.has(value)) continue;
    visitedObjects.add(value);

    if (Array.isArray(value)) {
      stack.push(...value);
      continue;
    }

    const nodeType = (value as ContentRecord)[V9_NODE_TYPE_KEY];

    if (typeof nodeType === 'string' && Object.hasOwn(NODE_KEYS, nodeType)) {
      return true;
    }

    stack.push(...Object.values(value));
  }

  return false;
};

/**
 * Converts a v9 content (`{ nodeType: 'translation', translation: … }`) to the
 * v10 syntax (`{ $t: … }`). Attributes are prefixed (`variable` →
 * `$variable`), `nested: { dictionaryKey, path }` becomes `$nest` + `$path`,
 * and fields starting with `$` are escaped (`$price` → `$$price`).
 *
 * Already converted nodes are kept, so the conversion can run twice.
 *
 * @throws {ContentSyntaxError} When a node cannot be converted and no `onError` is given.
 *
 * @example
 * v9ToV10Content({ count: { nodeType: 'plural', plural: { other: 'Items' }, variable: 'n' } });
 * // { count: { $plural: { other: 'Items' }, $variable: 'n' } }
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed with its last callers.
 */
export const v9ToV10Content = <Content = unknown>(
  content: unknown,
  { onError, omitComputedAttributes = false }: ContentConversionOptions = {}
): Content => {
  const report = createReporter(onError);

  const convertRecord = (
    record: ContentRecord,
    path: (string | number)[],
    getKey: (key: string) => string
  ): ContentRecord => {
    const result: ContentRecord = {};

    for (const key of Object.keys(record)) {
      result[getKey(key)] = convert(record[key], [...path, key]);
    }

    return result;
  };

  const convertV9Node = (
    node: ContentRecord,
    nodeTypeValue: string,
    path: (string | number)[]
  ): unknown => {
    if (!Object.hasOwn(NODE_KEYS, nodeTypeValue)) {
      report(
        new ContentSyntaxError(`Unknown node type "${nodeTypeValue}"`, path)
      );
      return node;
    }

    const nodeType = nodeTypeValue as ContentNodeType;

    if (!Object.hasOwn(node, nodeType)) {
      report(
        new ContentSyntaxError(
          `The "${nodeType}" node has no "${nodeType}" value`,
          path
        )
      );
      return node;
    }

    const nodeKey = NODE_KEYS[nodeType];
    const result: ContentRecord = {};

    if (nodeType === NESTED) {
      const nested = node[NESTED];

      if (!isPlainObject(nested) || typeof nested.dictionaryKey !== 'string') {
        report(
          new ContentSyntaxError(
            'The "nested" node expects a "dictionaryKey" string',
            path
          )
        );
        return node;
      }

      result[nodeKey] = nested.dictionaryKey;

      if (typeof nested.path === 'string') {
        result[NODE_ATTRIBUTE_KEYS.path] = nested.path;
      }
    } else {
      result[nodeKey] = convert(node[nodeType], [...path, nodeKey]);
    }

    for (const key of Object.keys(node)) {
      if (key === V9_NODE_TYPE_KEY || key === nodeType) continue;

      const attribute = node[key];

      if (attribute === undefined) continue;

      if (!isAttributeOf(nodeType, key as NodeAttributeName)) {
        report(
          new ContentSyntaxError(
            `"${key}" is not an attribute of the "${nodeType}" node`,
            path
          )
        );
        continue;
      }

      if (
        omitComputedAttributes &&
        COMPUTED_NODE_ATTRIBUTES.includes(key as NodeAttributeName)
      ) {
        continue;
      }

      result[NODE_ATTRIBUTE_KEYS[key as NodeAttributeName]] = attribute;
    }

    return result;
  };

  const convert = (value: unknown, path: (string | number)[]): unknown => {
    if (Array.isArray(value)) {
      return value.map((item, index) => convert(item, [...path, index]));
    }

    if (!isPlainObject(value)) return value;

    const v9NodeType = value[V9_NODE_TYPE_KEY];

    if (typeof v9NodeType === 'string') {
      return convertV9Node(value, v9NodeType, path);
    }

    // Already in the v10 syntax: keep its keys, convert its value
    const nodeType = getContentNodeType(value);

    if (nodeType !== undefined) {
      const nodeKey = NODE_KEYS[nodeType];

      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          key === nodeKey ? convert(item, [...path, key]) : item,
        ])
      );
    }

    // `$price` is a v9 field: written `$$price`. `$$price` is already escaped.
    return convertRecord(value, path, (key) =>
      isEscapedFieldKey(key) ? key : escapeFieldKey(key)
    );
  };

  return convert(content, []) as Content;
};

/**
 * Converts a v10 content (`{ $t: … }`) to the v9 shape (`{ nodeType:
 * 'translation', translation: … }`), for the clients still reading it.
 * Escaped fields are restored (`$$price` → `$price`).
 *
 * @example
 * v10ToV9Content({ footer: { $nest: 'footer', $path: 'links' } });
 * // { footer: { nodeType: 'nested', nested: { dictionaryKey: 'footer', path: 'links' } } }
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed with the support of
 * these clients in the backend.
 */
export const v10ToV9Content = <Content = unknown>(
  content: unknown,
  { omitComputedAttributes = false }: ContentConversionOptions = {}
): Content => {
  const convert = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(convert);

    if (!isPlainObject(value)) return value;

    const nodeType = getContentNodeType(value);

    if (nodeType === undefined) {
      const result: ContentRecord = {};

      for (const key of Object.keys(value)) {
        result[unescapeFieldKey(key)] = convert(value[key]);
      }

      return result;
    }

    const nodeKey = NODE_KEYS[nodeType];
    const result: ContentRecord = { [V9_NODE_TYPE_KEY]: nodeType };

    if (nodeType === NESTED) {
      const path = value[NODE_ATTRIBUTE_KEYS.path];

      result[NESTED] =
        typeof path === 'string'
          ? { dictionaryKey: value[nodeKey], path }
          : { dictionaryKey: value[nodeKey] };

      return result;
    }

    result[nodeType] = convert(value[nodeKey]);

    for (const key of Object.keys(value)) {
      if (key === nodeKey || !isNodeAttributeKey(key)) continue;

      const attributeName = getAttributeName(key);

      if (
        omitComputedAttributes &&
        COMPUTED_NODE_ATTRIBUTES.includes(attributeName)
      ) {
        continue;
      }

      result[attributeName] = value[key];
    }

    return result;
  };

  return convert(content) as Content;
};

/**
 * Adds the attributes the node functions compute to the nodes written
 * without them, as a JSON declaration holds them: `$fields` of an `$insert`,
 * `$tags` of an `$html`. The other nodes are kept.
 *
 * @example
 * withComputedAttributes({ greeting: { $insert: 'Hi {{name}}' } });
 * // { greeting: { $insert: 'Hi {{name}}', $fields: ['name'] } }
 */
export const withComputedAttributes = <Content = unknown>(
  content: Content
): Content => {
  const complete = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(complete);

    if (!isPlainObject(value)) return value;

    const nodeType = getContentNodeType(value);

    if (nodeType === undefined) {
      const result: ContentRecord = {};

      for (const key of Object.keys(value)) {
        result[key] = complete(value[key]);
      }

      return result;
    }

    const nodeKey = NODE_KEYS[nodeType];
    const nodeContent = complete(value[nodeKey]);

    if (
      nodeType === INSERTION &&
      value[NODE_ATTRIBUTE_KEYS.fields] === undefined
    ) {
      return { ...value, ...insert(nodeContent) };
    }

    if (
      nodeType === NODE_TYPE_HTML &&
      value[NODE_ATTRIBUTE_KEYS.tags] === undefined
    ) {
      return { ...value, ...html(nodeContent) };
    }

    return { ...value, [nodeKey]: nodeContent };
  };

  return complete(content) as Content;
};
