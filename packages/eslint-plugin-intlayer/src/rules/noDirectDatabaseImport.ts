import { type AstNode, toAstNode } from '../utils/ast';
import { createRule } from '../utils/createRule';

type MessageIds = 'useDatabaseCall';

/** A `.db` file: `./comments.db`, `@/comments.db.ts`. */
const DATABASE_FILE_EXPRESSION = /\.db(?:\.[cm]?[jt]sx?)?$/;

/** Files that compose `.db` files or test them. */
const ALLOWED_FILE_EXPRESSION = /\.(?:db|test|spec)\.[^/\\]+$/;

/**
 * Name an import specifier reads from its module, or `undefined` when nothing
 * of it can be a database function: a type, or a default export (which is also
 * how Bun imports a SQLite `.db` file).
 */
const getImportedName = (specifier: AstNode): string | undefined => {
  if (specifier['importKind'] === 'type') return undefined;
  if (specifier.type === 'ImportNamespaceSpecifier') return '<name>';
  if (specifier.type !== 'ImportSpecifier') return undefined;

  const imported = specifier['imported'] as AstNode;

  return (imported['name'] ?? imported['value']) as string;
};

export const noDirectDatabaseImport = createRule<[], MessageIds>(
  'no-direct-database-import',
  {
    meta: {
      type: 'problem',
      docs: {
        description:
          'Call database functions on their `key`, imported from `@intlayer/db`, rather than importing their `.db` file',
      },
      messages: {
        useDatabaseCall:
          "Import the `key` of this function from '@intlayer/db' and call `<key>.{{name}}()` instead of importing '{{source}}'. In a client bundle, this import raises `SERVER_ONLY` and may ship server code.",
      },
    },

    create: (context) => {
      if (ALLOWED_FILE_EXPRESSION.test(context.filename)) return {};

      return {
        ImportDeclaration: (importDeclaration) => {
          const node = toAstNode(importDeclaration);
          const source = (node['source'] as AstNode)['value'] as string;

          if (node['importKind'] === 'type') return;
          if (!DATABASE_FILE_EXPRESSION.test(source)) return;

          for (const specifier of node['specifiers'] as AstNode[]) {
            const name = getImportedName(specifier);

            if (!name) continue;

            context.report({
              node: specifier as never,
              messageId: 'useDatabaseCall',
              data: { name, source },
            });
          }
        },
      };
    },
  }
);
