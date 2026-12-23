import { extname } from 'node:path';
import { validateContentSyntax } from '@intlayer/core/messageFormat';
import {
  type Diagnostic,
  DiagnosticSeverity,
} from 'vscode-languageserver/node';
import { offsetToRange } from './findFieldInFile';
import { findJsonKeySpan, parseJsonContentFile } from './findKeyInContentFile';

const SOURCE = 'intlayer';

const JSON_EXTENSIONS: ReadonlySet<string> = new Set([
  '.json',
  '.jsonc',
  '.json5',
]);

/**
 * An error per content node of a JSON content file that breaks the `$`
 * syntax: v9 `nodeType` nodes, unknown `$` keys, misplaced attributes…
 * Each one is put on the key holding the node, or on `content` for an error
 * at its root.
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

  const declaration = parseJsonContentFile(text);

  if (!declaration || !('content' in declaration)) return [];

  const errors = validateContentSyntax(declaration.content, {
    // Collects every error instead of throwing at the first one
    onError: () => {},
  });

  return errors.flatMap((error) => {
    const span =
      findJsonKeySpan(text, ['content', ...error.segments.map(String)]) ??
      findJsonKeySpan(text, ['content']);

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
