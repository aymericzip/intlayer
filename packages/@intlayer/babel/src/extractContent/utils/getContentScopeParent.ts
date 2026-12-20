import type { NodePath } from '@babel/traverse';

/**
 * Next ancestor of `path` whose content variable may be read from `path`.
 *
 * The content variable is declared in a function's body, which its parameters
 * cannot see: a default value (`({ label = 'Hello' }) => …`) reads its content
 * from the scope around the function, so the function itself is skipped.
 */
export const getContentScopeParent = (path: NodePath): NodePath | null => {
  const { parentPath } = path;

  return parentPath?.isFunction() && path.listKey === 'params'
    ? parentPath.parentPath
    : parentPath;
};
