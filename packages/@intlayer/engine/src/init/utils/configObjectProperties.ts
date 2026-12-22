import * as recast from 'recast';

const { builders: b, namedTypes: n } = recast.types;

export type ObjectExpression = recast.types.namedTypes.ObjectExpression;
export type ObjectMember = ObjectExpression['properties'][number];
export type ExpressionNode = recast.types.namedTypes.Expression;

/**
 * Name of a property key (`clientId`, `'clientId'`), or `undefined` for a
 * computed key or a spread element.
 */
export const getPropertyName = (property: ObjectMember): string | undefined => {
  if (!('key' in property) || ('computed' in property && property.computed)) {
    return undefined;
  }

  const { key } = property;

  if (n.Identifier.check(key)) return key.name;
  if (n.StringLiteral.check(key)) return key.value;
  if (n.Literal.check(key) && typeof key.value === 'string') return key.value;

  return undefined;
};

/** Finds a property of an object literal by key name. */
export const findProperty = (
  objectExpression: ObjectExpression,
  name: string
): ObjectMember | undefined =>
  objectExpression.properties.find(
    (property) => getPropertyName(property) === name
  );

/** Value of a property, `undefined` for a method or a spread. */
export const getPropertyValue = (
  property: ObjectMember | undefined
): ExpressionNode | undefined =>
  property && 'value' in property
    ? (property.value as ExpressionNode)
    : undefined;

/** Removes a property of an object literal. */
export const removeProperty = (
  objectExpression: ObjectExpression,
  property: ObjectMember
): void => {
  const index = objectExpression.properties.indexOf(property);

  if (index !== -1) objectExpression.properties.splice(index, 1);
};

/** `name: value`, with a quoted key in JSON. */
export const createProperty = (
  name: string,
  value: ExpressionNode,
  isJSON: boolean
): ObjectMember =>
  b.property(
    'init',
    isJSON || !/^[A-Za-z_$][\w$]*$/.test(name)
      ? b.stringLiteral(name)
      : b.identifier(name),
    value as Parameters<typeof b.property>[2]
  ) as ObjectMember;

type CommentNode = recast.types.namedTypes.Comment;

/** Takes the comments attached to a node, so they survive its removal. */
export const takeComments = (node: unknown): CommentNode[] => {
  if (!node || typeof node !== 'object') return [];

  const commentedNode = node as { comments?: CommentNode[] | null };
  const comments = commentedNode.comments ?? [];

  commentedNode.comments = null;

  return comments;
};

/**
 * Attaches comments to a node. With `asLeading`, they are printed before it,
 * whatever side they were on.
 */
export const addComments = (
  node: unknown,
  comments: readonly CommentNode[],
  asLeading = false
): void => {
  if (!node || typeof node !== 'object' || comments.length === 0) return;

  const commentedNode = node as { comments?: CommentNode[] | null };
  const added = asLeading
    ? comments.map((comment) =>
        Object.assign(comment, { leading: true, trailing: false })
      )
    : comments;

  commentedNode.comments = [...(commentedNode.comments ?? []), ...added];
};

/** Value of a string literal, `undefined` for any other node. */
export const getStringValue = (node: unknown): string | undefined => {
  if (n.StringLiteral.check(node)) return node.value;
  if (n.Literal.check(node) && typeof node.value === 'string') {
    return node.value;
  }
  if (n.TemplateLiteral.check(node) && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined;
  }

  return undefined;
};

/**
 * Removes a section the migration emptied, unless comments are attached to
 * it: they may describe other sections.
 */
export const removeEmptiedSection = (
  configObject: ObjectExpression,
  name: string
): void => {
  const property = findProperty(configObject, name);
  const value = getPropertyValue(property);
  const hasComments = Boolean(
    (property as { comments?: unknown[] } | undefined)?.comments?.length
  );

  if (
    property &&
    n.ObjectExpression.check(value) &&
    value.properties.length === 0 &&
    !hasComments
  ) {
    removeProperty(configObject, property);
  }
};
