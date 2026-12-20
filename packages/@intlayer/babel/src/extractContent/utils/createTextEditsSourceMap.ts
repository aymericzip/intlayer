import MagicString, { type SourceMap } from 'magic-string';

/** A replacement of the `[start, end)` range of the original source. */
export type SourceTextEdit = {
  start: number;
  end: number;
  replacement: string;
};

/**
 * Builds the source map of text edits applied to `originalCode`.
 *
 * The edits must be sorted the way they were applied: by descending `start`,
 * then descending `end`. Each insertion is prepended to the left of its
 * position and replacements keep the insertions around them, which
 * reproduces that application order.
 *
 * @param originalCode - Source the edits were applied to.
 * @param sortedEdits - Edits in application order.
 * @param transformedCode - Code produced by applying the edits.
 * @param sourceFileName - File name recorded in the map.
 * @returns The map, or `null` when the edits overlap in a way the map cannot
 *          express (the resulting code then differs from `transformedCode`).
 */
export const createTextEditsSourceMap = (
  originalCode: string,
  sortedEdits: readonly SourceTextEdit[],
  transformedCode: string,
  sourceFileName: string
): SourceMap | null => {
  try {
    const magicString = new MagicString(originalCode);

    for (const { start, end, replacement } of sortedEdits) {
      if (start === end) {
        magicString.prependLeft(start, replacement);
      } else {
        // Content only: insertions at the range boundaries survive
        magicString.update(start, end, replacement);
      }
    }

    // Never ship a map that describes other code than the one returned
    if (magicString.toString() !== transformedCode) return null;

    return magicString.generateMap({
      source: sourceFileName,
      includeContent: true,
      hires: 'boundary',
    });
  } catch {
    return null;
  }
};
