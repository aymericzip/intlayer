import { isDeepStrictEqual } from 'node:util';
import {
  type ContentSyntaxError,
  hasV9ContentNodes,
  V9_NODE_TYPE_KEY,
  v9ToV10Content,
} from '@intlayer/core/messageFormat';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  COMPUTED_NODE_ATTRIBUTES,
  type ContentNodeType,
  escapeFieldKey,
  getContentNodeType,
  getNodeAttributeKey,
  getNodeKey,
  isEscapedFieldKey,
  NESTED,
  NODE_ATTRIBUTES,
  NODE_KEY_PREFIX,
  NODE_KEYS,
  type NodeAttributeName,
} from '@intlayer/types/nodeType';
import * as recast from 'recast';
import { transformJSONFile } from '../writeContentDeclaration/transformJSONFile';

const builders = recast.types.builders;
const namedTypes = recast.types.namedTypes;

/** Wraps a JSON source so that the JavaScript parser reads it as an expression. */
const WRAPPER_PREFIX = 'const _content = ';
const WRAPPER_SUFFIX = ';';

/** A node of the recast AST, read through its runtime shape. */
type ASTNode = recast.types.ASTNode & Record<string, any>;

/** Result of the conversion of a JSON content file. */
export type ConvertedJSONContent = {
  /** New source of the file. */
  fileContent: string;
  /**
   * Whether the comments and formatting of the file could not all be kept
   * (the file was printed again from its data).
   */
  isReformatted: boolean;
  /** Nodes the conversion refused (unknown node type, misplaced attribute…). */
  errors: ContentSyntaxError[];
};

/** Name of a property of an object literal, quoted or not. */
const getPropertyName = (property: ASTNode): string | undefined => {
  if (
    !namedTypes.Property.check(property) &&
    !namedTypes.ObjectProperty.check(property)
  ) {
    return undefined;
  }

  const key = property.key as ASTNode;

  if (namedTypes.Identifier.check(key)) return key.name;

  return typeof key.value === 'string' ? key.value : undefined;
};

/** Renames a property, keeping the quoting of its key. */
const renameProperty = (property: ASTNode, name: string): void => {
  property.key = namedTypes.Identifier.check(property.key)
    ? builders.identifier(name)
    : builders.stringLiteral(name);
};

/** String held by a literal node, `undefined` for any other node. */
const getStringLiteral = (node: ASTNode | undefined): string | undefined =>
  node &&
  (namedTypes.Literal.check(node) || namedTypes.StringLiteral.check(node)) &&
  typeof node.value === 'string'
    ? node.value
    : undefined;

/**
 * Value of a literal AST (objects, arrays, strings, numbers, booleans, null),
 * as a JSON, JSONC or JSON5 file holds.
 *
 * @throws When the AST holds an expression a data file cannot.
 */
const evaluateLiteralNode = (node: ASTNode): unknown => {
  if (namedTypes.ObjectExpression.check(node)) {
    const record: Record<string, unknown> = {};

    for (const property of node.properties as ASTNode[]) {
      const propertyName = getPropertyName(property);

      if (propertyName === undefined) {
        throw new Error(`Unsupported property ${property.type}`);
      }

      record[propertyName] = evaluateLiteralNode(property.value);
    }

    return record;
  }

  if (namedTypes.ArrayExpression.check(node)) {
    return (node.elements as ASTNode[]).map(evaluateLiteralNode);
  }

  if (
    namedTypes.Literal.check(node) ||
    namedTypes.StringLiteral.check(node) ||
    namedTypes.NumericLiteral.check(node) ||
    namedTypes.BooleanLiteral.check(node)
  ) {
    return node.value;
  }

  if (namedTypes.NullLiteral.check(node)) return null;

  if (namedTypes.TemplateLiteral.check(node) && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked;
  }

  if (
    namedTypes.UnaryExpression.check(node) &&
    (node.operator === '-' || node.operator === '+')
  ) {
    const value = evaluateLiteralNode(node.argument);

    return node.operator === '-' ? -Number(value) : Number(value);
  }

  if (namedTypes.Identifier.check(node)) {
    if (node.name === 'Infinity') return Number.POSITIVE_INFINITY;
    if (node.name === 'NaN') return Number.NaN;
  }

  throw new Error(`Unsupported expression ${node.type}`);
};

/** Whether a node type takes an attribute. */
const isAttributeOf = (
  nodeType: ContentNodeType,
  attributeName: string
): attributeName is NodeAttributeName =>
  NODE_ATTRIBUTES[nodeType]?.includes(attributeName as NodeAttributeName) ??
  false;

/**
 * Moves the comments of a removed property onto the property that follows it
 * (or precedes it, for the last one).
 */
const keepComments = (
  removedProperty: ASTNode,
  properties: ASTNode[],
  index: number
): void => {
  const comments = removedProperty.comments as ASTNode[] | undefined;

  if (!comments?.length) return;

  const target = properties[index + 1] ?? properties[index - 1];

  if (!target) return;

  target.comments = [...comments, ...((target.comments as ASTNode[]) ?? [])];
};

/**
 * Rewrites, in place, the v9 nodes of a content AST to the v10 syntax: the
 * same rules as `v9ToV10Content`, applied to the source so that comments,
 * key order and the spelling of the values are kept.
 */
const convertContentNode = (node: ASTNode): void => {
  if (namedTypes.ArrayExpression.check(node)) {
    for (const element of node.elements as ASTNode[]) {
      if (element) convertContentNode(element);
    }
    return;
  }

  if (!namedTypes.ObjectExpression.check(node)) return;

  const properties = node.properties as ASTNode[];
  const nodeTypeProperty = properties.find(
    (property) => getPropertyName(property) === V9_NODE_TYPE_KEY
  );
  const v9NodeType = getStringLiteral(nodeTypeProperty?.value);

  if (nodeTypeProperty && v9NodeType !== undefined) {
    convertV9Node(node, v9NodeType);
    return;
  }

  const propertyNames = properties.map(getPropertyName);
  // Keys only: enough to tell an already converted node
  const existingNodeType = getContentNodeType(
    Object.fromEntries(propertyNames.map((name) => [name, true]))
  );

  if (existingNodeType !== undefined) {
    const nodeKey = getNodeKey(existingNodeType);

    for (const property of properties) {
      if (getPropertyName(property) === nodeKey) {
        convertContentNode(property.value);
      }
    }
    return;
  }

  for (const property of properties) {
    const propertyName = getPropertyName(property);

    // `$price` is a v9 field: written `$$price`
    if (
      propertyName?.startsWith(NODE_KEY_PREFIX) &&
      !isEscapedFieldKey(propertyName)
    ) {
      renameProperty(property, escapeFieldKey(propertyName));
    }

    convertContentNode(property.value);
  }
};

/** Rewrites a v9 node (`{ nodeType, [nodeType]: value, …attributes }`). */
const convertV9Node = (node: ASTNode, v9NodeType: string): void => {
  // Left as written: `v9ToV10Content` reports it
  if (!Object.hasOwn(NODE_KEYS, v9NodeType)) return;

  const nodeType = v9NodeType as ContentNodeType;
  const properties = node.properties as ASTNode[];
  const valueProperty = properties.find(
    (property) => getPropertyName(property) === nodeType
  );

  if (!valueProperty) return;

  const nodeKey = getNodeKey(nodeType);
  const convertedProperties: ASTNode[] = [];

  for (const [index, property] of properties.entries()) {
    const propertyName = getPropertyName(property);

    if (propertyName === V9_NODE_TYPE_KEY) {
      keepComments(property, properties, index);
      continue;
    }

    if (property === valueProperty) {
      if (nodeType !== NESTED) {
        renameProperty(property, nodeKey);
        convertContentNode(property.value);
        convertedProperties.push(property);
        continue;
      }

      // `nested: { dictionaryKey, path }` → `$nest` + `$path`
      const nested = property.value as ASTNode;

      if (!namedTypes.ObjectExpression.check(nested)) return;

      const nestedProperties = nested.properties as ASTNode[];
      const dictionaryKeyProperty = nestedProperties.find(
        (nestedProperty) => getPropertyName(nestedProperty) === 'dictionaryKey'
      );
      const pathProperty = nestedProperties.find(
        (nestedProperty) => getPropertyName(nestedProperty) === 'path'
      );

      if (getStringLiteral(dictionaryKeyProperty?.value) === undefined) return;

      convertedProperties.push(
        Object.assign(
          builders.property('init', builders.stringLiteral(nodeKey), {
            ...dictionaryKeyProperty!.value,
          }),
          { comments: property.comments }
        )
      );

      if (getStringLiteral(pathProperty?.value) !== undefined) {
        convertedProperties.push(
          builders.property(
            'init',
            builders.stringLiteral(getNodeAttributeKey('path')),
            { ...pathProperty!.value }
          )
        );
      }
      continue;
    }

    // An attribute the node does not take is dropped, as `v9ToV10Content` does
    if (
      propertyName === undefined ||
      !isAttributeOf(nodeType, propertyName) ||
      COMPUTED_NODE_ATTRIBUTES.includes(propertyName)
    ) {
      keepComments(property, properties, index);
      continue;
    }

    renameProperty(property, getNodeAttributeKey(propertyName));
    convertedProperties.push(property);
  }

  node.properties = convertedProperties;
};

/**
 * Whether the root object of a file is a content declaration (`key` +
 * `content`), whose content only is converted. A content rule file is
 * content as a whole.
 */
const isDeclarationRoot = (root: unknown): root is Dictionary =>
  typeof root === 'object' &&
  root !== null &&
  !Array.isArray(root) &&
  'content' in root &&
  typeof (root as Record<string, unknown>).key === 'string';

/** Removes the wrapper added for the parser, whatever recast reprinted. */
const unwrapPrintedCode = (printedCode: string): string => {
  const start = printedCode.startsWith(WRAPPER_PREFIX)
    ? WRAPPER_PREFIX.length
    : 0;
  const end = printedCode.endsWith(WRAPPER_SUFFIX)
    ? printedCode.length - WRAPPER_SUFFIX.length
    : printedCode.length;

  return printedCode.slice(start, end);
};

/** Parses a JSON source printed from its data or written back. */
const parseDataSource = (fileContent: string): unknown => {
  const ast = recast.parse(`${WRAPPER_PREFIX}${fileContent}${WRAPPER_SUFFIX}`);

  return evaluateLiteralNode(
    (ast.program.body[0] as ASTNode).declarations[0].init
  );
};

/**
 * Converts the v9 content nodes of a `.content.json` (`.jsonc`, `.json5`) or
 * of a JSON content rule file to the v10 syntax. Comments, key order and the
 * spelling of the values (HTML entities…) are kept. The computed attributes
 * (`fields`, `tags`…) are left out.
 *
 * @returns `undefined` when the file holds no v9 node, or is not a data file.
 */
export const convertV9JSONContent = (
  fileContent: string
): ConvertedJSONContent | undefined => {
  let ast: ReturnType<typeof recast.parse>;
  let rootNode: ASTNode;
  let source: unknown;

  try {
    ast = recast.parse(`${WRAPPER_PREFIX}${fileContent}${WRAPPER_SUFFIX}`);
    rootNode = (ast.program.body[0] as ASTNode).declarations[0].init;
    source = evaluateLiteralNode(rootNode);
  } catch {
    return undefined;
  }

  const declaration = isDeclarationRoot(source) ? source : undefined;
  const isDeclaration = declaration !== undefined;
  const sourceContent = declaration ? declaration.content : source;

  if (!hasV9ContentNodes(sourceContent)) return undefined;

  const errors: ContentSyntaxError[] = [];
  const expectedContent = v9ToV10Content(sourceContent, {
    omitComputedAttributes: true,
    onError: (error) => {
      errors.push(error);
    },
  });
  const expected = declaration
    ? { ...declaration, content: expectedContent }
    : expectedContent;

  if (isDeclaration) {
    const contentProperty = (rootNode.properties as ASTNode[]).find(
      (property) => getPropertyName(property) === 'content'
    );

    if (contentProperty) convertContentNode(contentProperty.value);
  } else {
    convertContentNode(rootNode);
  }

  const convertedFileContent = unwrapPrintedCode(
    recast.print(ast, { tabWidth: 2, quote: 'double', trailingComma: false })
      .code
  );

  try {
    if (isDeepStrictEqual(parseDataSource(convertedFileContent), expected)) {
      return {
        fileContent: convertedFileContent,
        isReformatted: false,
        errors,
      };
    }
  } catch {}

  // The source could not be converted in place: written back from its data
  const writtenBackFileContent = isDeclaration
    ? transformJSONFile(fileContent, expected as Dictionary)
    : undefined;

  try {
    if (
      writtenBackFileContent !== undefined &&
      isDeepStrictEqual(parseDataSource(writtenBackFileContent), expected)
    ) {
      return {
        fileContent: writtenBackFileContent,
        isReformatted: true,
        errors,
      };
    }
  } catch {}

  return {
    fileContent: `${JSON.stringify(expected, null, 2)}\n`,
    isReformatted: true,
    errors,
  };
};
