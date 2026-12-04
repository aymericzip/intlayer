import type { NodePath } from '@babel/traverse';
import * as t from '@babel/types';

/** Whether the function holds JSX, nested callbacks included (`items.map(…)`). */
const rendersJsx = (path: NodePath): boolean => {
  let isFound = false;

  path.traverse({
    'JSXElement|JSXFragment'(innerPath) {
      isFound = true;
      innerPath.stop();
    },
  });

  return isFound;
};

/** Whether the function already calls a hook (`useState`, `React.useMemo`…). */
const callsHook = (path: NodePath): boolean => {
  let isFound = false;

  path.traverse({
    CallExpression(innerPath) {
      const { callee } = innerPath.node;
      const calleeName = t.isIdentifier(callee)
        ? callee.name
        : t.isMemberExpression(callee) && t.isIdentifier(callee.property)
          ? callee.property.name
          : undefined;

      if (calleeName && /^use[A-Z]/.test(calleeName)) {
        isFound = true;
        innerPath.stop();
      }
    },
    // A nested function's hooks are its own
    Function(innerPath) {
      innerPath.skip();
    },
  });

  return isFound;
};

/** Whether the function is called directly (`Name()`) somewhere in its file. */
const isCalledDirectly = (path: NodePath, name: string): boolean => {
  const scope = path.isFunctionDeclaration()
    ? path.parentPath?.scope
    : path.parentPath?.isVariableDeclarator()
      ? path.parentPath.scope
      : undefined;
  const binding = scope?.getBinding(name);

  return (
    binding?.referencePaths.some(
      (referencePath) =>
        referencePath.parentPath?.isCallExpression() === true &&
        referencePath.parentPath.node.callee === referencePath.node
    ) ?? false
  );
};

/**
 * Whether a capitalized function is a component, so the hook may be injected
 * in it.
 *
 * As in React's own inference, it must render (hold JSX) or already call a
 * hook: `const COLUMN_TITLES = () => ({ … })` is a plain function. And it must
 * not be called directly in its file: a caller may skip that call on later
 * renders (the React Compiler memoizes it), and a hook inside it with it,
 * which React reports as "Rendered fewer hooks than expected" (#300).
 *
 * @param path - The function.
 * @param name - Its name, already known to start with a capital letter.
 */
export const isComponentFunction = (path: NodePath, name: string): boolean =>
  (rendersJsx(path) || callsHook(path)) && !isCalledDirectly(path, name);
