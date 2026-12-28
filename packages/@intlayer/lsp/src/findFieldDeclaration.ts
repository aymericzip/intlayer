import { extname } from 'node:path';
import { escapeFieldKey } from '@intlayer/types/nodeType';
import { escapeRegularExpression } from './escapeRegularExpression';
import {
  getPropertyKeyName,
  nodeEnd,
  nodeStart,
  type OxcNode,
  parseText,
} from './oxcUtils';

/** Offsets of a declaration inside a file's text. */
export type OffsetSpan = { start: number; end: number };

export const JSON_EXTENSIONS: ReadonlySet<string> = new Set([
  '.json',
  '.jsonc',
  '.json5',
]);
export const SCRIPT_EXTENSIONS: ReadonlySet<string> = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.mts',
  '.cts',
]);

/** A property matched while walking an object literal. */
type PropertyMatch = {
  keyNode: OxcNode;
  /** Number of path segments consumed up to this property. */
  matchedSegmentCount: number;
};

/** Strip `x as T`, `x satisfies T` and `(x)` wrappers. */
const unwrapExpression = (node: OxcNode | undefined): OxcNode | undefined => {
  let current = node;

  while (
    current?.['type'] === 'TSAsExpression' ||
    current?.['type'] === 'TSSatisfiesExpression' ||
    current?.['type'] === 'ParenthesizedExpression'
  ) {
    current = current['expression'] as OxcNode | undefined;
  }

  return current;
};

/**
 * The object literal properties are read from: the node itself, or the first
 * object argument of a wrapping call (`t({ … })`, `enu({ … })`).
 */
const getObjectLiteral = (node: OxcNode | undefined): OxcNode | undefined => {
  const expression = unwrapExpression(node);

  if (expression?.['type'] === 'ObjectExpression') return expression;

  if (expression?.['type'] === 'CallExpression') {
    const firstArgument = unwrapExpression(
      (expression['arguments'] as OxcNode[] | undefined)?.[0]
    );

    if (firstArgument?.['type'] === 'ObjectExpression') return firstArgument;
  }

  return undefined;
};

const findPropertyByName = (
  objectNode: OxcNode,
  propertyName: string
): OxcNode | undefined =>
  ((objectNode['properties'] as OxcNode[] | undefined) ?? []).find(
    (property) =>
      (property['type'] === 'Property' ||
        property['type'] === 'ObjectProperty') &&
      getPropertyKeyName(property['key'] as OxcNode | undefined) ===
        propertyName
  );

/**
 * Deepest property reached by walking `segments` through nested object
 * literals, where one property may consume several segments when its name is
 * their dotted join (flat `'profile.title'` keys).
 */
const findDeepestProperty = (
  objectNode: OxcNode,
  segments: string[],
  consumedSegmentCount = 0
): PropertyMatch | null => {
  let best: PropertyMatch | null = null;
  const remaining = segments.length - consumedSegmentCount;

  for (let length = 1; length <= remaining; length++) {
    const propertyName = segments
      .slice(consumedSegmentCount, consumedSegmentCount + length)
      .join('.');
    const property = findPropertyByName(objectNode, propertyName);

    if (!property) continue;

    const matchedSegmentCount = consumedSegmentCount + length;
    let match: PropertyMatch = {
      keyNode: property['key'] as OxcNode,
      matchedSegmentCount,
    };

    const childObject = getObjectLiteral(property['value'] as OxcNode);

    if (matchedSegmentCount < segments.length && childObject) {
      match =
        findDeepestProperty(childObject, segments, matchedSegmentCount) ??
        match;
    }

    if (match.matchedSegmentCount === segments.length) return match;

    if (!best || match.matchedSegmentCount > best.matchedSegmentCount) {
      best = match;
    }
  }

  return best;
};

/** The root object literal of a JSON document. */
export const getJsonRootObject = (
  text: string
): { rootObject: OxcNode; offsetShift: number } | null => {
  // Parsed as a parenthesised expression so a bare `{…}` is not read as a
  // block statement; every offset is then shifted by the added `(`.
  const program = parseText(`(${text}\n)`);
  const statement = (program?.['body'] as OxcNode[] | undefined)?.[0];
  const rootObject = getObjectLiteral(
    statement?.['expression'] as OxcNode | undefined
  );

  return rootObject ? { rootObject, offsetShift: 1 } : null;
};

/** The object literal a content declaration file exports. */
export const getContentFileRootObject = (
  program: OxcNode | null
): OxcNode | null => {
  const body = (program?.['body'] as OxcNode[] | undefined) ?? [];

  const exportDefault = body.find(
    (statement) => statement['type'] === 'ExportDefaultDeclaration'
  );
  let declaration = unwrapExpression(
    exportDefault?.['declaration'] as OxcNode | undefined
  );

  if (!declaration) {
    for (const statement of body) {
      const expression = statement['expression'] as OxcNode | undefined;
      const left = expression?.['left'] as OxcNode | undefined;
      if (
        expression?.['type'] === 'AssignmentExpression' &&
        (left?.['object'] as OxcNode)?.['name'] === 'module' &&
        (left?.['property'] as OxcNode)?.['name'] === 'exports'
      ) {
        declaration = unwrapExpression(expression['right'] as OxcNode);
      }
    }
  }

  // `const content = { … } satisfies Dictionary; export default content;`
  if (declaration?.['type'] === 'Identifier') {
    const variableName = declaration['name'] as string;

    for (const statement of body) {
      const variableDeclaration =
        statement['type'] === 'ExportNamedDeclaration'
          ? (statement['declaration'] as OxcNode | undefined)
          : statement;

      if (variableDeclaration?.['type'] !== 'VariableDeclaration') continue;

      const declarator = (
        (variableDeclaration['declarations'] as OxcNode[]) ?? []
      ).find(
        (candidate) =>
          (candidate['id'] as OxcNode | undefined)?.['name'] === variableName
      );

      if (declarator) {
        declaration = unwrapExpression(
          declarator['init'] as OxcNode | undefined
        );
        break;
      }
    }
  }

  return getObjectLiteral(declaration) ?? null;
};

/**
 * Regex fallback for formats with no AST (YAML, Markdown frontmatter): the
 * leaf field name written as a property key.
 */
const findLeafPropertyByText = (
  text: string,
  fieldPath: string[]
): OffsetSpan | null => {
  const leafName = fieldPath.at(-1);

  if (!leafName) return null;

  const match = new RegExp(
    `(?<![.\\w])(['"\`]?)${escapeRegularExpression(escapeFieldKey(leafName))}\\1\\s*:`,
    'm'
  ).exec(text);

  if (!match) return null;

  const start = match.index + match[1]!.length;

  return { start, end: start + escapeFieldKey(leafName).length };
};

const toSpan = (match: PropertyMatch, offsetShift: number): OffsetSpan => ({
  start: nodeStart(match.keyNode) - offsetShift,
  end: nodeEnd(match.keyNode) - offsetShift,
});

/**
 * Property of a message file a field is declared by: under the namespace of
 * its dictionary, or at the root of a file holding a single one.
 */
const findCatalogProperty = (
  rootObject: OxcNode,
  dictionaryKey: string,
  segments: string[]
): PropertyMatch | null => {
  const underNamespace = findDeepestProperty(rootObject, [
    dictionaryKey,
    ...segments,
  ]);

  if (underNamespace?.matchedSegmentCount === segments.length + 1) {
    return underNamespace;
  }

  const atRoot =
    segments.length > 0 ? findDeepestProperty(rootObject, segments) : null;

  return atRoot?.matchedSegmentCount === segments.length
    ? atRoot
    : (underNamespace ?? atRoot);
};

/**
 * Locate where a dictionary field is declared in its source file.
 *
 * - Message files (JSON, or a script exporting messages) may hold the dictionary at their root or under a property
 *   named after it (one file splitting into several dictionaries); both are
 *   tried, with nested and flat dotted keys. JSON content declarations
 *   (`key` + `content`, as the compiler writes them) are walked from `content`.
 * - Content declaration files (`.content.ts`) are walked from the exported
 *   object's `content` property.
 * - Other formats fall back to a text search on the leaf name.
 *
 * With an empty `fieldPath`, the dictionary itself is located: its namespace
 * property in a message file, or the `key` property of a content file.
 *
 * @returns The span of the property key, or `null` when not found.
 */
export const findFieldDeclaration = (
  text: string,
  filePath: string,
  dictionaryKey: string,
  fieldPath: string[]
): OffsetSpan | null => {
  const extension = extname(filePath).toLowerCase();
  const segments = fieldPath.flatMap((propertyName) => propertyName.split('.'));
  // Content declarations escape the field `$price` as `$$price`, catalogs don't
  const contentPath =
    segments.length > 0
      ? ['content', ...segments.map(escapeFieldKey)]
      : ['key'];

  if (JSON_EXTENSIONS.has(extension)) {
    const json = getJsonRootObject(text);

    if (!json) return findLeafPropertyByText(text, fieldPath);

    // JSON content declaration (`{ "key": …, "content": { … } }`), as the
    // compiler writes them
    if (findPropertyByName(json.rootObject, 'key')) {
      const underContent = findDeepestProperty(json.rootObject, contentPath);

      if (underContent?.matchedSegmentCount === contentPath.length) {
        return toSpan(underContent, json.offsetShift);
      }
    }

    const match = findCatalogProperty(json.rootObject, dictionaryKey, segments);

    return match ? toSpan(match, json.offsetShift) : null;
  }

  if (SCRIPT_EXTENSIONS.has(extension)) {
    const rootObject = getContentFileRootObject(parseText(text));

    if (rootObject) {
      const match =
        findDeepestProperty(rootObject, contentPath) ??
        // Messages exported by a script (`messages/en.ts`)
        findCatalogProperty(rootObject, dictionaryKey, segments);

      if (match) return toSpan(match, 0);
    }
  }

  return findLeafPropertyByText(text, fieldPath);
};
