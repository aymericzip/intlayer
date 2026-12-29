import { normalizeModule } from '@intlayer/config/file';

/** A `query` or `mutation` exported by a `.db` file. */
export type DatabaseFunctionDeclaration = {
  /** `key` of the definition: the export it is called on. */
  key: string;
  /** Name of the export. */
  name: string;
  /** Absolute path of the file. */
  filePath: string;
};

const IMPORT_EXPRESSION =
  /^import (?:.*, )?\{([^}]*)\} from "@intlayer\/db";$/gm;
const EXPORT_EXPRESSION = /^export \{([^}]*)\};$/gm;
const DECLARATION_EXPRESSION =
  /^(?:const|let|var) ([\w$]+) = (?:\/\* @__PURE__ \*\/ )?([\w$]+)\(/gm;

/** Strings, templates, comments and regular expressions: never brackets. */
const LITERAL_EXPRESSION =
  /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\/|\/(?![ /*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//y;

const KEY_EXPRESSION = /key: (?:(["'`])([^"'`$\\\n]*)\1(?=[,\s}]))?/y;

/** Pairs of an import or export clause: `a, b as c` gives `[a, a], [b, c]`. */
const parseClause = (clause: string): [source: string, target: string][] =>
  clause
    .split(',')
    .map((specifier) => specifier.trim())
    .filter(Boolean)
    .map((specifier) => {
      const [source, target = source] = specifier.split(' as ');

      return [source!, target!];
    });

/** Every pair of the clauses an expression matches. */
const matchClauses = (code: string, expression: RegExp) =>
  [...code.matchAll(expression)].flatMap(([, clause]) => parseClause(clause!));

/**
 * Reads the `key` of a definition, skipping the nested objects: an argument
 * may be named `key` too.
 *
 * @param code - Source in the layout of `normalizeModule`.
 * @param start - Index following the parenthesis of `query(`.
 * @returns `undefined` without a `key` written as a string literal.
 */
const readDefinitionKey = (code: string, start: number): string | undefined => {
  if (code[start] !== '{') return undefined;

  let depth = 0;

  for (let index = start; index < code.length; index += 1) {
    const character = code[index]!;

    if (depth === 1 && /[{,\s]/.test(code[index - 1]!)) {
      KEY_EXPRESSION.lastIndex = index;
      const match = KEY_EXPRESSION.exec(code);

      if (match) return match[2] || undefined;
    }

    LITERAL_EXPRESSION.lastIndex = index;
    const literal = LITERAL_EXPRESSION.exec(code)?.[0];

    if (literal) {
      index += literal.length - 1;
    } else if ('{[('.includes(character)) {
      depth += 1;
    } else if ('}])'.includes(character)) {
      depth -= 1;

      if (depth === 0) return undefined;
    }
  }

  return undefined;
};

/**
 * Lists the `query` and `mutation` functions a file exports, read from its
 * source without running it:
 * `export const getComments = query({ key: 'blog', … })`.
 *
 * @param filePath - Absolute path of the file.
 * @returns The functions; none when the file is missing or invalid, which the
 * bundler reports.
 * @throws When a function has no `key`, or one that is not a string literal.
 */
export const readDatabaseFunctions = async (
  filePath: string
): Promise<DatabaseFunctionDeclaration[]> => {
  const code = await normalizeModule(filePath).catch(() => '');

  // `import { query as defineQuery }` is followed too
  const factoryNames = new Set(
    matchClauses(code, IMPORT_EXPRESSION)
      .filter(([imported]) => imported === 'query' || imported === 'mutation')
      .map(([, local]) => local)
  );
  const exportNames = matchClauses(code, EXPORT_EXPRESSION);

  return [...code.matchAll(DECLARATION_EXPRESSION)]
    .filter(([, , callee]) => factoryNames.has(callee!))
    .flatMap(({ 0: declaration, 1: localName, 2: callee, index }) => {
      const key = readDefinitionKey(code, index + declaration.length);

      return exportNames
        .filter(([local, name]) => local === localName && name !== 'default')
        .map(([, name]) => {
          if (!key) {
            throw new Error(
              `${name} needs a \`key\` written as a string literal, which is read at build time: ${callee}({ key: 'comment', … }), in ${filePath}`
            );
          }

          return { key, name, filePath };
        });
    });
};
