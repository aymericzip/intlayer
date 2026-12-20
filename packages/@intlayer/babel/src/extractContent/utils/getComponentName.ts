import type { NodePath } from '@babel/traverse';
import * as t from '@babel/types';

/** Wrappers returning a component that renders the function they receive. */
const COMPONENT_WRAPPERS = new Set<string>(['memo', 'forwardRef', 'observer']);

/** Name given to an anonymous default export (`export default () => <p />`). */
const ANONYMOUS_COMPONENT_NAME = 'AnonymousComponent';

/** Whether `node` is `memo(…)`, `React.forwardRef(…)`… */
const isComponentWrapperCall = (
  node: t.Node | null | undefined
): node is t.CallExpression => {
  if (!t.isCallExpression(node)) return false;

  const { callee } = node;

  return (
    (t.isIdentifier(callee) && COMPONENT_WRAPPERS.has(callee.name)) ||
    (t.isMemberExpression(callee) &&
      t.isIdentifier(callee.property) &&
      COMPONENT_WRAPPERS.has(callee.property.name))
  );
};

/**
 * Outermost expression holding the same component as the function: climbs
 * wrapper calls (`memo(forwardRef(fn))`) and TypeScript casts (`fn as FC`).
 */
const getComponentExpression = (functionPath: NodePath): NodePath => {
  let current = functionPath;

  for (let parent = current.parentPath; parent; parent = parent.parentPath) {
    const isWrapperArgument =
      isComponentWrapperCall(parent.node) &&
      parent.node.arguments[0] === current.node;
    const isCast =
      parent.isTSAsExpression() ||
      parent.isTSSatisfiesExpression() ||
      parent.isParenthesizedExpression();

    if (!isWrapperArgument && !isCast) break;

    current = parent;
  }

  return current;
};

/**
 * Resolves the name of the component from various function declaration types,
 * looking through `memo` / `forwardRef` wrappers.
 */
export const getComponentName = (path: NodePath): string | undefined => {
  if (path.isFunctionDeclaration()) {
    return (
      path.node.id?.name ??
      (path.parentPath.isExportDefaultDeclaration()
        ? ANONYMOUS_COMPONENT_NAME
        : undefined)
    );
  }

  if (path.isArrowFunctionExpression() || path.isFunctionExpression()) {
    const { parentPath } = getComponentExpression(path);

    if (
      parentPath?.isVariableDeclarator() &&
      t.isIdentifier(parentPath.node.id)
    ) {
      return parentPath.node.id.name;
    }

    if (parentPath?.isExportDefaultDeclaration()) {
      return (
        (path.isFunctionExpression() ? path.node.id?.name : undefined) ??
        ANONYMOUS_COMPONENT_NAME
      );
    }
  }

  return undefined;
};
