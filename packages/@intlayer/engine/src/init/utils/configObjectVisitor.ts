import * as recast from 'recast';

const { namedTypes: n } = recast.types;

/** TypeScript wrappers a config object can sit in: `satisfies`, `as`, `!`. */
const TYPE_WRAPPER_NODE_TYPES = new Set([
  'TSSatisfiesExpression',
  'TSAsExpression',
  'TSNonNullExpression',
  'ParenthesizedExpression',
]);

/**
 * Visits the configuration object of a config file (`export default`,
 * `module.exports`, `defineConfig({ ... })`, through `satisfies` / `as`).
 */
export const genericRecastVisit = (
  ast: any,
  updateConfigObject: (obj: any) => void,
  callNames: string[] = ['defineConfig']
) => {
  /**
   * Unwraps a config expression — either a bare `{ ... }` object literal or a
   * `defineConfig({ ... })` call — and runs `updateConfigObject` on its object
   * expression.
   */
  const applyToConfigExpression = (expr: any) => {
    if (!expr) return;

    if (TYPE_WRAPPER_NODE_TYPES.has(expr.type)) {
      applyToConfigExpression(expr.expression);
    } else if (n.ObjectExpression.check(expr)) {
      updateConfigObject(expr);
    } else if (
      n.CallExpression.check(expr) &&
      n.Identifier.check(expr.callee) &&
      callNames.includes(expr.callee.name)
    ) {
      if (n.ObjectExpression.check(expr.arguments[0])) {
        updateConfigObject(expr.arguments[0]);
      }
    }
  };

  /**
   * Resolves an identifier reference (e.g. `export default config` /
   * `module.exports = config`) back to the config expression it was declared
   * with, then runs the updater on it.
   */
  const resolveIdentifierConfig = (name: string) => {
    ast.program.body.forEach((stmt: any) => {
      if (n.VariableDeclaration.check(stmt)) {
        stmt.declarations.forEach((vdecl: any) => {
          if (
            n.VariableDeclarator.check(vdecl) &&
            n.Identifier.check(vdecl.id) &&
            vdecl.id.name === name
          ) {
            applyToConfigExpression(vdecl.init);
          }
        });
      }
    });
  };

  recast.visit(ast, {
    visitExportDefaultDeclaration(path) {
      const decl = path.node.declaration;

      if (n.Identifier.check(decl)) {
        resolveIdentifierConfig(decl.name);
      } else {
        applyToConfigExpression(decl);
      }
      return false;
    },
    visitAssignmentExpression(path) {
      const { left, right } = path.node;

      if (
        n.MemberExpression.check(left) &&
        recast.print(left).code === 'module.exports'
      ) {
        if (n.Identifier.check(right)) {
          resolveIdentifierConfig(right.name);
        } else {
          applyToConfigExpression(right);
        }
      }
      return false;
    },
  });
};
