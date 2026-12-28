/**
 * Reader and editor of the message files written in TypeScript or JavaScript
 * (`export default { … }`). As for the JSON ones, a change only rewrites the
 * values that differ: imports, types, comments and layout survive.
 */
import { extname } from 'node:path';
import { typescriptParser } from '../utils/babelParser';
import {
  DEFAULT_INDENTATION,
  type DocumentPrinter,
  editDocument,
  getDocumentLayout,
  isRecord,
  type JSONNode,
  type JSONPrimitive,
  type JSONProperty,
  toValue,
} from './jsonDocument';

/** Node of the Babel AST. */
type ScriptNode = { type: string; start: number; end: number } & Record<
  string,
  unknown
>;

const IDENTIFIER_EXPRESSION = /^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u;

/** Wrappers that only matter to TypeScript: `{ … } as const`. */
const TYPE_WRAPPERS = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
  'TSNonNullExpression',
]);

const unwrapTypes = (node: ScriptNode | undefined): ScriptNode | undefined => {
  let current = node;

  while (current && TYPE_WRAPPERS.has(current.type)) {
    current = current['expression'] as ScriptNode | undefined;
  }

  return current;
};

/** Value of a literal, `undefined` when it depends on code. */
const getLiteralValue = (node: ScriptNode): JSONPrimitive | undefined => {
  switch (node.type) {
    case 'StringLiteral':
    case 'NumericLiteral':
    case 'BooleanLiteral':
      return node['value'] as JSONPrimitive;
    case 'NullLiteral':
      return null;
    case 'UnaryExpression': {
      const value = getLiteralValue(node['argument'] as ScriptNode);

      return node['operator'] === '-' && typeof value === 'number'
        ? -value
        : undefined;
    }
    case 'TemplateLiteral': {
      const [text, ...otherTexts] = node['quasis'] as ScriptNode[];

      return otherTexts.length === 0
        ? (text!['value'] as { cooked: string }).cooked
        : undefined;
    }
    case 'BinaryExpression': {
      // A long text split over several lines
      const left = getLiteralValue(node['left'] as ScriptNode);
      const right = getLiteralValue(node['right'] as ScriptNode);

      return node['operator'] === '+' &&
        typeof left === 'string' &&
        typeof right === 'string'
        ? left + right
        : undefined;
    }
    default:
      return undefined;
  }
};

/** Name of a property, `undefined` when it depends on code. */
const getPropertyKey = (property: ScriptNode): string | undefined => {
  const key = property['key'] as ScriptNode;

  if (!property['computed'] && key.type === 'Identifier') {
    return key['name'] as string;
  }

  const value = getLiteralValue(key);

  return value === undefined ? undefined : String(value);
};

const isParenthesized = (node: ScriptNode): boolean =>
  Boolean((node['extra'] as { parenthesized?: boolean })?.parenthesized);

const toDocumentNode = (node: ScriptNode): JSONNode => {
  const { start, end } = node;
  const expression: JSONNode = { type: 'expression', start, end };

  if (node.type === 'ObjectExpression') {
    const properties: JSONProperty[] = [];

    for (const property of node['properties'] as ScriptNode[]) {
      const value = property['value'] as ScriptNode;
      const key =
        property.type === 'ObjectProperty'
          ? getPropertyKey(property)
          : undefined;

      // A spread, a method or a computed name: the keys are not all known
      if (key === undefined || isParenthesized(value)) return expression;

      properties.push({
        key,
        start: property.start,
        value: toDocumentNode(value),
      });
    }

    return { type: 'object', start, end, properties };
  }

  if (node.type === 'ArrayExpression') {
    const elements = node['elements'] as (ScriptNode | null)[];

    return elements.every(
      (element) =>
        element && element.type !== 'SpreadElement' && !isParenthesized(element)
    )
      ? {
          type: 'array',
          start,
          end,
          items: (elements as ScriptNode[]).map(toDocumentNode),
        }
      : expression;
  }

  const value = getLiteralValue(node);

  return value === undefined
    ? expression
    : { type: 'primitive', start, end, value };
};

/** Initial values of the top-level variables of a program, by name. */
const getVariables = (body: ScriptNode[]): Map<string, ScriptNode> =>
  new Map(
    body
      .map((statement) =>
        statement.type === 'ExportNamedDeclaration'
          ? (statement['declaration'] as ScriptNode | null)
          : statement
      )
      .filter((statement) => statement?.type === 'VariableDeclaration')
      .flatMap((statement) => statement!['declarations'] as ScriptNode[])
      .flatMap((declarator): [string, ScriptNode][] => {
        const { name } = declarator['id'] as { name?: string };
        const value = declarator['init'] as ScriptNode | null;

        return name && value ? [[name, value]] : [];
      })
  );

const isModuleExports = (node: ScriptNode): boolean =>
  node.type === 'MemberExpression' &&
  (node['object'] as ScriptNode)['name'] === 'module' &&
  (node['property'] as ScriptNode)['name'] === 'exports';

/** Names a statement exports, with the variable each one stands for. */
const getNamedExports = (
  statement: ScriptNode
): { exportedName: string; variableName: string }[] => {
  if (statement.type !== 'ExportNamedDeclaration' || statement['source']) {
    return [];
  }

  const declaration = statement['declaration'] as ScriptNode | null;

  if (declaration) {
    return [...getVariables([declaration]).keys()].map((name) => ({
      exportedName: name,
      variableName: name,
    }));
  }

  return (statement['specifiers'] as ScriptNode[]).map((specifier) => {
    const exported = specifier['exported'] as { name?: string; value?: string };

    return {
      exportedName: exported.name ?? exported.value ?? '',
      variableName: (specifier['local'] as { name: string }).name,
    };
  });
};

/**
 * Messages a script exports: its default export, or its only exported object
 * (`export const en = { … }`).
 */
const findExportedMessages = (body: ScriptNode[]): ScriptNode | undefined => {
  const variables = getVariables(body);
  const resolveVariable = (
    node: ScriptNode | undefined
  ): ScriptNode | undefined => {
    const value = unwrapTypes(node);

    return value?.type === 'Identifier'
      ? unwrapTypes(variables.get(value['name'] as string))
      : value;
  };

  for (const statement of body) {
    if (statement.type === 'ExportDefaultDeclaration') {
      return resolveVariable(statement['declaration'] as ScriptNode);
    }

    // `export = { … }`
    if (statement.type === 'TSExportAssignment') {
      return resolveVariable(statement['expression'] as ScriptNode);
    }

    const assignment = statement['expression'] as ScriptNode | undefined;

    if (
      assignment?.type === 'AssignmentExpression' &&
      isModuleExports(assignment['left'] as ScriptNode)
    ) {
      return resolveVariable(assignment['right'] as ScriptNode);
    }
  }

  const namedExports = body.flatMap(getNamedExports);
  const defaultExport = namedExports.find(
    ({ exportedName }) => exportedName === 'default'
  );

  if (defaultExport) {
    return unwrapTypes(variables.get(defaultExport.variableName));
  }

  const exportedObjects = namedExports
    .map(({ variableName }) => unwrapTypes(variables.get(variableName)))
    .filter((value) => value?.type === 'ObjectExpression');

  return exportedObjects.length === 1 ? exportedObjects[0] : undefined;
};

/** @throws When the script is malformed, or exports no object literal. */
const parseMessagesNode = (text: string): JSONNode => {
  const { program } = typescriptParser.parse(text) as unknown as {
    program: { body: ScriptNode[] };
  };
  const messages = findExportedMessages(program.body);

  if (messages?.type !== 'ObjectExpression') {
    throw new SyntaxError(
      'The messages are not an object written in the file, such as `export default { … }`: Intlayer cannot edit them'
    );
  }

  return toDocumentNode(messages);
};

type ScriptStyle = {
  quote: '"' | "'";
  /** Whether every property name is quoted, even when it needs not be. */
  hasQuotedKeys: boolean;
  hasTrailingCommas: boolean;
  lineEnding: string;
  indentationUnit: string;
};

const DEFAULT_STYLE: ScriptStyle = {
  quote: '"',
  hasQuotedKeys: false,
  hasTrailingCommas: true,
  lineEnding: '\n',
  indentationUnit: DEFAULT_INDENTATION,
};

/** Style of the values already in a file. */
const getScriptStyle = (text: string): ScriptStyle => ({
  ...getDocumentLayout(text),
  // The first quote that opens a text, not an apostrophe in a message
  quote: /(?:from\s*|[:([{,=]\s*)(["'])/.exec(text)?.[1] === "'" ? "'" : '"',
  hasQuotedKeys:
    /["'][\w$]+["']\s*:/.test(text) && !/[{,]\s*[\w$]+\s*:/.test(text),
  hasTrailingCommas:
    /,\s*[}\]]/.test(text) || !/[^\s{[,]\s*\n\s*[}\]]/.test(text),
});

const createPrinter = ({
  quote,
  hasQuotedKeys,
  hasTrailingCommas,
  lineEnding,
  indentationUnit,
}: ScriptStyle): DocumentPrinter => {
  const printText = (value: string): string => {
    const doubleQuoted = JSON.stringify(value);

    // The quote that needs no escape wins, as formatters do
    return quote === '"' || (value.includes("'") && !value.includes('"'))
      ? doubleQuoted
      : `'${doubleQuoted
          .slice(1, -1)
          .replaceAll('\\"', '"')
          .replaceAll("'", "\\'")}'`;
  };

  const printKey = (key: string): string =>
    !hasQuotedKeys && IDENTIFIER_EXPRESSION.test(key) ? key : printText(key);

  const printValue = (value: unknown, indentation: string): string => {
    if (typeof value === 'string') return printText(value);

    const isList = Array.isArray(value);

    if (!isList && !isRecord(value)) return JSON.stringify(value) ?? 'null';

    const innerIndentation = `${indentation}${indentationUnit}`;
    const lines = isList
      ? value.map((item) => printValue(item, innerIndentation))
      : Object.entries(value)
          .filter(([, propertyValue]) => propertyValue !== undefined)
          .map(
            ([key, propertyValue]) =>
              `${printKey(key)}: ${printValue(propertyValue, innerIndentation)}`
          );
    const [opening, closing] = isList ? '[]' : '{}';

    if (lines.length === 0) return `${opening}${closing}`;

    return [
      opening,
      lines
        .map((line) => `${innerIndentation}${line}`)
        .join(`,${lineEnding}`)
        .concat(hasTrailingCommas ? ',' : ''),
      `${indentation}${closing}`,
    ].join(lineEnding);
  };

  return { printValue, printKey, valueSeparator: ' ', inlineSeparator: ' ' };
};

/**
 * Messages written in a script, read without running it.
 *
 * Call `loadBabelParser` first when the caller is asynchronous.
 *
 * @throws When the script is malformed, or computes a part of its messages.
 */
export const parseScriptDocument = (text: string): unknown =>
  toValue(parseMessagesNode(text));

/**
 * Edits the messages of a script, the rest of its code being kept.
 *
 * @param text - Source of the script.
 * @param nextMessages - Messages the script must export.
 * @param previousMessages - Messages it exports, needed when a part of them is
 * code (an imported object): this part can only stay the same.
 * @throws When the edit changes code.
 */
export const editScriptDocument = (
  text: string,
  nextMessages: unknown,
  previousMessages?: unknown
): string =>
  editDocument(
    text,
    parseMessagesNode(text),
    nextMessages,
    createPrinter(getScriptStyle(text)),
    previousMessages
  );

/**
 * Source of a new script exporting messages.
 *
 * @param filePath - Path of the script, whose extension tells its module
 * system.
 */
export const createScriptDocument = (
  messages: unknown,
  filePath: string
): string => {
  const messagesText = createPrinter(DEFAULT_STYLE).printValue(messages, '');

  return extname(filePath) === '.cjs'
    ? `module.exports = ${messagesText};\n`
    : `export default ${messagesText};\n`;
};
