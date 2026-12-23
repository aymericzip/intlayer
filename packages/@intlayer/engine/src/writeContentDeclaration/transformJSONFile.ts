import { V9_NODE_TYPE_KEY } from '@intlayer/core/messageFormat';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  getContentNodeType,
  getNodeKey,
  isNodeKey,
} from '@intlayer/types/nodeType';
import * as recast from 'recast';
import { restoreHTMLEntities } from './restoreHTMLEntities';

const b = recast.types.builders;
const n = recast.types.namedTypes;

/**
 * Checks if a value is a plain object (and not null/array)
 */
const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

/**
 * Checks if a recast AST node value matches the incoming primitive value.
 */
const isPrimitiveEqual = (astNode: any, val: unknown): boolean => {
  if (val === null) {
    return n.Literal.check(astNode) && astNode.value === null;
  }
  if (
    typeof val === 'string' ||
    typeof val === 'number' ||
    typeof val === 'boolean'
  ) {
    return (
      (n.Literal.check(astNode) ||
        n.StringLiteral.check(astNode) ||
        n.NumericLiteral.check(astNode) ||
        n.BooleanLiteral.check(astNode)) &&
      astNode.value === val
    );
  }
  return false;
};

/**
 * Robustly finds a property in a recast ObjectExpression.
 * Handles quoted ("key") or unquoted (key) properties.
 */
const getMatchingProperty = (node: any, key: string) => {
  return node.properties.find((prop: any) => {
    if (n.Property.check(prop) || n.ObjectProperty.check(prop)) {
      if (n.Identifier.check(prop.key) && prop.key.name === key) return true;
      if (n.StringLiteral.check(prop.key) && prop.key.value === key)
        return true;
      if (n.Literal.check(prop.key) && prop.key.value === key) return true;
    }
    return false;
  });
};

/** Name of a property of an object literal, quoted or not. */
const getPropertyName = (prop: any): string | undefined => {
  if (!n.Property.check(prop) && !n.ObjectProperty.check(prop)) {
    return undefined;
  }

  if (n.Identifier.check(prop.key)) return prop.key.name;

  const { value } = prop.key as { value?: unknown };

  return typeof value === 'string' ? value : undefined;
};

/**
 * Key identifying the node an object literal declares: its node key (`$t`),
 * `nodeType` for a v9 node, `undefined` for a plain object.
 */
const getDeclaredNodeKey = (node: any): string | undefined => {
  for (const prop of node.properties) {
    const propName = getPropertyName(prop);

    if (
      propName !== undefined &&
      (isNodeKey(propName) || propName === V9_NODE_TYPE_KEY)
    ) {
      return propName;
    }
  }

  return undefined;
};

/** Node key of a value (`$t`), `undefined` for a plain object. */
const getValueNodeKey = (
  value: Record<string, unknown>
): string | undefined => {
  const nodeType = getContentNodeType(value);

  return nodeType === undefined ? undefined : getNodeKey(nodeType);
};

/**
 * Removes the properties of an object literal that `record` no longer holds:
 * the editor writes the whole `metadata`, so a deleted field leaves the file.
 */
const removeMissingProperties = (
  node: any,
  record: Record<string, unknown>
): void => {
  if (!n.ObjectExpression.check(node)) return;

  node.properties = node.properties.filter((prop: any) => {
    if (!n.Property.check(prop) && !n.ObjectProperty.check(prop)) return true;

    const propName = n.Identifier.check(prop.key)
      ? prop.key.name
      : String((prop.key as { value?: unknown }).value);

    return Object.hasOwn(record, propName);
  });
};

/**
 * Recursively builds a clean recast AST node from a plain JS value.
 * Because these nodes lack `loc` tracking, recast is forced to pretty-print them.
 */
const buildASTNode = (val: unknown): any => {
  if (val === null) return b.literal(null);

  if (
    typeof val === 'string' ||
    typeof val === 'number' ||
    typeof val === 'boolean'
  ) {
    return b.literal(val);
  }

  if (Array.isArray(val)) {
    return b.arrayExpression(val.map((item) => buildASTNode(item)));
  }

  if (isPlainObject(val)) {
    return b.objectExpression(
      Object.entries(val)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) =>
          b.property('init', b.stringLiteral(k), buildASTNode(v))
        )
    );
  }

  return b.literal(null); // Fallback
};

/**
 * Recursively updates the AST object literal with new data.
 */
const updateObjectLiteral = (node: any, data: Record<string, any>) => {
  for (const [key, val] of Object.entries(data)) {
    if (val === undefined) {
      continue;
    }

    const existingProp = getMatchingProperty(node, key);

    if (existingProp?.comments) {
      existingProp.comments.forEach((c: any) => {
        if ((c.type === 'Line' || c.type === 'CommentLine') && c.trailing) {
          // Convert to block comment and tag it to force Recast to print it inline
          c.type = c.type === 'Line' ? 'Block' : 'CommentBlock';
          c.value = `__INLINE_LINE__${c.value}`;
          c.leading = false;
          c.trailing = true;
        }
      });
    }

    if (isPlainObject(val)) {
      if (existingProp && n.ObjectExpression.check(existingProp.value)) {
        const valueNodeKey = getValueNodeKey(val);

        if (getDeclaredNodeKey(existingProp.value) !== valueNodeKey) {
          // Another node (or a node replacing a plain object): merging would
          // leave the keys of the former one behind
          existingProp.value = buildASTNode(val);
        } else {
          updateObjectLiteral(existingProp.value, val);

          // The attributes a node no longer holds leave it
          if (valueNodeKey !== undefined) {
            removeMissingProperties(existingProp.value, val);
          }
        }
      } else {
        if (existingProp) {
          // Prevent AST invalidation if the primitive value is identical
          const isIdentical =
            n.Literal.check(existingProp.value) &&
            existingProp.value.value === val;

          if (!isIdentical) {
            existingProp.value = buildASTNode(val);
          }
        } else {
          node.properties.push(
            b.property('init', b.stringLiteral(key), buildASTNode(val))
          );
        }
      }
    } else {
      // Handle primitives and arrays
      if (existingProp) {
        // Skip assignment if the primitive value is identical
        if (!isPrimitiveEqual(existingProp.value, val)) {
          existingProp.value = buildASTNode(val);
        }
      } else {
        node.properties.push(
          b.property('init', b.stringLiteral(key), buildASTNode(val))
        );
      }
    }
  }
};

export const transformJSONFile = (
  fileContent: string,
  dictionary: Dictionary
): string => {
  // Wrap content to create valid syntax for the parser
  const wrappedContent = `const _config = ${fileContent.trim() || '{}'};`;

  let ast: ReturnType<typeof recast.parse>;
  try {
    ast = recast.parse(wrappedContent);
  } catch {
    // Fallback if parsing failed
    return JSON.stringify(dictionary, null, 2);
  }

  // Navigate the AST to locate the object literal initialized to `_config`
  const declaration = ast.program.body[0];
  let objectLiteral: any;

  if (
    n.VariableDeclaration.check(declaration) &&
    declaration.declarations.length > 0 &&
    n.VariableDeclarator.check(declaration.declarations[0]) &&
    n.ObjectExpression.check(declaration.declarations[0].init)
  ) {
    objectLiteral = declaration.declarations[0].init;
  }

  const content = restoreHTMLEntities(dictionary.content, ast);

  // Update the AST in place
  updateObjectLiteral(objectLiteral, { ...dictionary, content });

  if (dictionary.metadata !== undefined) {
    removeMissingProperties(
      getMatchingProperty(objectLiteral, 'metadata')?.value,
      dictionary.metadata
    );
  }

  // Print the full AST to utilize the global token stream for inline comments
  const printedCode = recast.print(ast, {
    tabWidth: 2,
    quote: 'double',
    trailingComma: false,
  }).code;

  // Extract the target object literal cleanly
  const startIndex = printedCode.indexOf('{');
  const endIndex = printedCode.lastIndexOf('}');
  let finalOutput = printedCode.substring(startIndex, endIndex + 1);

  // Revert the tagged block comment back to an inline line comment and fix comma placement
  finalOutput = finalOutput.replace(
    /\s*\/\*__INLINE_LINE__(.*?)\*\/(\s*,?)/g,
    '$2 //$1'
  );

  // Collapse empty lines injected by Recast around commented properties
  finalOutput = finalOutput.replace(/\n[ \t]*\n/g, '\n');

  return finalOutput;
};
