import { posix } from 'node:path';
import { decode, encode } from '@jridgewell/sourcemap-codec';

/**
 * A dictionary facade chunk, and where its default export really lives.
 *
 * When `intlayerChunk` groups dictionaries, every `import()` of a dictionary
 * JSON still needs a module of its own, so the bundler emits one facade per
 * dictionary and locale (`export { n as default } from "./group.js"`): a
 * 70-byte file costing a full request. Redirecting the `import()` to the group
 * chunk drops that request.
 */
export type DictionaryFacadeRedirect = {
  facadeFileName: string;
  /** Chunk holding the dictionary. */
  targetFileName: string;
  /** Name the target chunk exports the dictionary under. */
  exportName: string;
};

/** The subset of an output chunk a facade is recognised from. */
export type FacadeCandidateChunk = {
  fileName: string;
  moduleIds: readonly string[];
  facadeModuleId?: string | null;
};

/** The ESTree node shape the facade reader inspects. */
type EstreeNode = { type: string; [field: string]: unknown };

const isEstreeNode = (value: unknown): value is EstreeNode =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as EstreeNode).type === 'string';

/** Name of an import/export specifier side (identifier or string literal). */
const getSpecifierName = (node: unknown): string | undefined => {
  if (!isEstreeNode(node)) return undefined;
  if (node.type === 'Identifier' && typeof node.name === 'string') {
    return node.name;
  }
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return node.value;
  }
  return undefined;
};

/** Specifiers of a declaration, as `[local, exported/imported]` names. */
const readSpecifiers = (
  declaration: EstreeNode,
  outerField: 'exported' | 'imported'
): [string, string][] =>
  ((declaration.specifiers as unknown[]) ?? []).flatMap((specifier) => {
    if (!isEstreeNode(specifier)) return [];

    const local = getSpecifierName(specifier.local);
    const outer = getSpecifierName(specifier[outerField]);

    return local && outer ? [[local, outer] as [string, string]] : [];
  });

/**
 * Recognises a chunk that only re-exports one dictionary from another chunk,
 * in either shape the bundler prints:
 *
 * - `export { n as default } from "./group.js";`
 * - `import { n as en_default } from "./group.js"; export { en_default as default };`
 *
 * Anything else (side effects, several sources, a chunk with modules of its
 * own) is left alone, so a redirect never skips code.
 *
 * @param chunk - Output chunk.
 * @param program - ESTree `Program` of the chunk's code.
 * @param isDictionaryModule - Whether a module id is a groupable dictionary.
 * @returns The redirect, or `null` when the chunk is not such a facade.
 */
export const readDictionaryFacade = (
  chunk: FacadeCandidateChunk,
  program: unknown,
  isDictionaryModule: (moduleId: string) => boolean
): DictionaryFacadeRedirect | null => {
  if (chunk.moduleIds.length > 0 || !chunk.facadeModuleId) return null;
  if (!isDictionaryModule(chunk.facadeModuleId)) return null;
  if (!isEstreeNode(program) || !Array.isArray(program.body)) return null;

  const statements = program.body.filter(isEstreeNode);
  if (statements.length !== program.body.length) return null;
  // A facade exposing more than the dictionary may be read for those names.
  const exportSpecifiers = statements.at(-1)?.specifiers;
  if (!Array.isArray(exportSpecifiers) || exportSpecifiers.length !== 1) {
    return null;
  }

  const getSource = (statement: EstreeNode): string | undefined =>
    isEstreeNode(statement.source) && typeof statement.source.value === 'string'
      ? statement.source.value
      : undefined;

  let source: string | undefined;
  let exportName: string | undefined;

  if (
    statements.length === 1 &&
    statements[0]!.type === 'ExportNamedDeclaration'
  ) {
    source = getSource(statements[0]!);
    exportName = readSpecifiers(statements[0]!, 'exported').find(
      ([, exported]) => exported === 'default'
    )?.[0];
  } else if (
    statements.length === 2 &&
    statements[0]!.type === 'ImportDeclaration' &&
    statements[1]!.type === 'ExportNamedDeclaration' &&
    !statements[1]!.source
  ) {
    source = getSource(statements[0]!);
    const defaultLocal = readSpecifiers(statements[1]!, 'exported').find(
      ([, exported]) => exported === 'default'
    )?.[0];
    exportName = readSpecifiers(statements[0]!, 'imported').find(
      ([local]) => local === defaultLocal
    )?.[1];
  }

  if (!source?.startsWith('.') || !exportName) return null;

  return {
    facadeFileName: chunk.fileName,
    targetFileName: posix.join(posix.dirname(chunk.fileName), source),
    exportName,
  };
};

/** A replacement of `code.slice(start, end)`; never spans a line break. */
export type TextEdit = { start: number; end: number; replacement: string };

/** Relative specifier from one output file to another. */
const toRelativeSpecifier = (fromFileName: string, toFileName: string) => {
  const relativePath = posix.relative(posix.dirname(fromFileName), toFileName);
  return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
};

/** Reads a literal module path, including Rolldown's expression-free templates. */
const readPath = (node: EstreeNode): string | undefined => {
  if (node.type === 'Literal' && typeof node.value === 'string')
    return node.value;
  if (
    node.type !== 'TemplateLiteral' ||
    !Array.isArray(node.quasis) ||
    node.quasis.length !== 1
  )
    return undefined;
  const quasi = node.quasis[0];
  return (quasi.value as { cooked?: string }).cooked;
};

/** Redirects literal imports and the file table in Vite's generated preload helper. */
export const collectFacadeRedirectEdits = (
  code: string,
  importerFileName: string,
  redirects: ReadonlyMap<string, DictionaryFacadeRedirect>,
  program: unknown
): TextEdit[] => {
  const edits: TextEdit[] = [];

  const redirectPath = (node: EstreeNode, importEnd?: number) => {
    const path = readPath(node);
    if (!path || typeof node.start !== 'number' || typeof node.end !== 'number')
      return;
    const isRelative = path.startsWith('./') || path.startsWith('../');
    if (importEnd !== undefined && !isRelative) return;
    const fileName = isRelative
      ? posix.join(posix.dirname(importerFileName), path)
      : path;
    const redirect = redirects.get(fileName);
    if (!redirect) return;
    // Preserve source-map line offsets for path literals containing a line continuation.
    if (/[\r\n]/.test(code.slice(node.start, node.end))) return;
    const targetPath = isRelative
      ? toRelativeSpecifier(importerFileName, redirect.targetFileName)
      : redirect.targetFileName;
    edits.push({
      start: node.start,
      end: node.end,
      replacement: JSON.stringify(targetPath),
    });
    if (importEnd !== undefined) {
      const property = /^[A-Za-z_$][\w$]*$/.test(redirect.exportName)
        ? `.${redirect.exportName}`
        : `[${JSON.stringify(redirect.exportName)}]`;
      edits.push({
        start: importEnd,
        end: importEnd,
        replacement: `.then((m) => ({ default: m${property} }))`,
      });
    }
  };

  const visit = (value: unknown, inVitePreloadHelper = false): void => {
    if (Array.isArray(value)) {
      for (const child of value) visit(child, inVitePreloadHelper);
      return;
    }
    if (!isEstreeNode(value)) return;
    if (
      value.type === 'ImportExpression' &&
      isEstreeNode(value.source) &&
      !value.options &&
      !value.phase &&
      typeof value.end === 'number'
    ) {
      redirectPath(value.source, value.end);
      return;
    }
    if (
      inVitePreloadHelper &&
      value.type === 'ArrayExpression' &&
      Array.isArray(value.elements)
    ) {
      for (const element of value.elements) {
        if (isEstreeNode(element)) redirectPath(element);
      }
      return;
    }
    const isVitePreloadHelper =
      value.type === 'VariableDeclarator' &&
      isEstreeNode(value.id) &&
      value.id.name === '__vite__mapDeps' &&
      isEstreeNode(value.init) &&
      value.init.type === 'ArrowFunctionExpression';
    for (const child of Object.values(value)) {
      if (typeof child === 'object')
        visit(child, inVitePreloadHelper || isVitePreloadHelper);
    }
  };

  visit(program);
  return edits.sort((first, second) => first.start - second.start);
};

/** Applies non-overlapping edits, sorted by `start`. */
export const applyTextEdits = (code: string, edits: TextEdit[]): string => {
  let result = '';
  let cursor = 0;

  for (const edit of edits) {
    result += code.slice(cursor, edit.start) + edit.replacement;
    cursor = edit.end;
  }

  return result + code.slice(cursor);
};

/**
 * Shifts a source map's generated columns for single-line edits, so mappings
 * after an edit on the same line keep pointing at the right code.
 *
 * @param mappings - VLQ `mappings` of the map generated for `code`.
 * @param code - Code before the edits.
 * @param edits - Edits sorted by `start`, none spanning a line break.
 */
export const shiftSourceMapMappings = (
  mappings: string,
  code: string,
  edits: TextEdit[]
): string => {
  const lineStarts = [0];
  for (let index = 0; index < code.length; index++) {
    if (code[index] === '\n') lineStarts.push(index + 1);
  }

  const getLine = (offset: number): number => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (lineStarts[middle]! <= offset) low = middle;
      else high = middle - 1;
    }
    return low;
  };

  const editsByLine = new Map<number, { endColumn: number; delta: number }[]>();
  for (const edit of edits) {
    const line = getLine(edit.start);
    const lineEdits = editsByLine.get(line) ?? [];
    lineEdits.push({
      endColumn: edit.end - lineStarts[line]!,
      delta: edit.replacement.length - (edit.end - edit.start),
    });
    editsByLine.set(line, lineEdits);
  }

  const decoded = decode(mappings);

  for (const [line, lineEdits] of editsByLine) {
    for (const segment of decoded[line] ?? []) {
      const generatedColumn = segment[0];
      segment[0] += lineEdits
        .filter((lineEdit) => lineEdit.endColumn <= generatedColumn)
        .reduce((total, lineEdit) => total + lineEdit.delta, 0);
    }
  }

  return encode(decoded);
};
