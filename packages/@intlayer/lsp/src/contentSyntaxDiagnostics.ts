import { extname } from 'node:path';
import { validateContentSyntax } from '@intlayer/core/messageFormat';
import {
  type Diagnostic,
  DiagnosticSeverity,
} from 'vscode-languageserver/node';
import type { OffsetSpan } from './findFieldDeclaration';
import { offsetToRange } from './findFieldInFile';
import { type JsonDocument, parseJsonDocument } from './jsonDocument';

const SOURCE = 'intlayer';

const JSON_EXTENSIONS: ReadonlySet<string> = new Set([
  '.json',
  '.jsonc',
  '.json5',
]);

/** Span of the last key of `keyPath`, array items being placed on their list. */
const findClosestKeySpan = (
  { getKeySpan }: JsonDocument,
  keyPath: string[]
): OffsetSpan | undefined => {
  for (let length = keyPath.length; length > 0; length--) {
    const span = getKeySpan(keyPath.slice(0, length));

    if (span) return span;
  }

  return undefined;
};

/**
 * An error per content node of a JSON content file that breaks the `$`
 * syntax: v9 `nodeType` nodes, unknown `$` keys, misplaced attributes…
 * Each one is put on the key holding the node: `content` for an error at its
 * root, the list for a node in an array.
 *
 * @example
 * computeContentSyntaxDiagnostics(
 *   '{ "key": "app", "content": { "title": { "nodeType": "translation" } } }',
 *   '/app.content.json'
 * );
 * // → [{ message: '"nodeType" is the v9 content format…', range: … "title" }]
 */
export const computeContentSyntaxDiagnostics = (
  text: string,
  absolutePath: string
): Diagnostic[] => {
  if (!JSON_EXTENSIONS.has(extname(absolutePath).toLowerCase())) return [];

  const declaration = parseJsonDocument(text);

  if (!declaration || !('content' in declaration.value)) return [];

  const errors = validateContentSyntax(declaration.value['content'], {
    // Collects every error instead of throwing at the first one
    onError: () => {},
  });

  return errors.flatMap((error) => {
    const span = findClosestKeySpan(declaration, [
      'content',
      ...error.segments.map(String),
    ]);

    if (!span) return [];

    return [
      {
        range: offsetToRange(text, span.start, span.end),
        severity: DiagnosticSeverity.Error,
        source: SOURCE,
        message: error.message,
      },
    ];
  });
};
