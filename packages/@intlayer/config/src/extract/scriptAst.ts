/**
 * Node of a script's syntax tree, Babel (`StringLiteral`) or ESTree
 * (`Literal`), as produced by `@babel/parser`, Vue and Svelte.
 */
export type ScriptNode = {
  type: string;
  start?: number | null;
  end?: number | null;
};

/** Ancestors of a node, outermost first. */
export type ScriptAncestors = readonly ScriptNode[];

/** Fields holding no syntax, or the node's parent. */
const SKIPPED_FIELDS = new Set<string>([
  'loc',
  'name_loc',
  'extra',
  'parent',
  'errors',
  'tokens',
  'comments',
  'leadingComments',
  'innerComments',
  'trailingComments',
]);

export const isScriptNode = (value: unknown): value is ScriptNode =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Partial<ScriptNode>).type === 'string';

/** Value of a node's field, whatever its type. */
export const getField = (node: ScriptNode | undefined, name: string): unknown =>
  (node as Record<string, unknown> | undefined)?.[name];

/** Child node held by a field. */
export const getChild = (
  node: ScriptNode | undefined,
  name: string
): ScriptNode | undefined => {
  const value = getField(node, name);

  return isScriptNode(value) ? value : undefined;
};

/** Child nodes held by a list field, holes excluded. */
export const getChildren = (
  node: ScriptNode | undefined,
  name: string
): ScriptNode[] => {
  const value = getField(node, name);

  return Array.isArray(value) ? value.filter(isScriptNode) : [];
};

/** Name of an identifier node. */
export const getIdentifierName = (
  node: ScriptNode | undefined
): string | undefined => {
  const name = node?.type === 'Identifier' ? getField(node, 'name') : undefined;

  return typeof name === 'string' ? name : undefined;
};

/** Value of a string literal node. */
export const getStringValue = (
  node: ScriptNode | undefined
): string | undefined => {
  if (node?.type !== 'StringLiteral' && node?.type !== 'Literal')
    return undefined;

  const value = getField(node, 'value');

  return typeof value === 'string' ? value : undefined;
};

/** Name of the function a call expression calls (`cn` in `cn('flex')`). */
export const getCalleeName = (
  node: ScriptNode | undefined
): string | undefined =>
  node?.type === 'CallExpression'
    ? getIdentifierName(getChild(node, 'callee'))
    : undefined;

/**
 * Visits `node` and its descendants in source order. Returning `false` skips
 * the children of a node.
 */
export const walkScript = (
  node: ScriptNode,
  visit: (node: ScriptNode, ancestors: ScriptAncestors) => boolean | void
): void => {
  const ancestors: ScriptNode[] = [];

  const walk = (current: ScriptNode): void => {
    if (visit(current, ancestors) === false) return;

    ancestors.push(current);

    for (const [name, value] of Object.entries(current)) {
      if (SKIPPED_FIELDS.has(name)) continue;

      if (Array.isArray(value)) {
        for (const item of value) if (isScriptNode(item)) walk(item);
      } else if (isScriptNode(value)) {
        walk(value);
      }
    }

    ancestors.pop();
  };

  walk(node);
};
