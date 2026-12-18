/** Unchanged lines kept around each change. */
const CONTEXT_LINES = 3;

/** Largest comparison table; past it, the changed block is shown whole. */
const MAX_COMPARED_CELLS = 4_000_000;

const toLines = (value: unknown): string[] =>
  value === undefined ? [] : JSON.stringify(value, null, 2).split('\n');

/** Line diff of two blocks, from their longest common subsequence. */
const diffBlocks = (before: string[], after: string[]): string[] => {
  const removeAll = before.map((line) => `- ${line}`);
  const addAll = after.map((line) => `+ ${line}`);
  const width = after.length + 1;

  if (!before.length || !after.length) return [...removeAll, ...addAll];
  if ((before.length + 1) * width > MAX_COMPARED_CELLS) {
    return [...removeAll, ...addAll];
  }

  // lengths[row * width + column]: common lines of both remaining blocks
  const lengths = new Uint32Array((before.length + 1) * width);

  for (let row = before.length - 1; row >= 0; row--) {
    for (let column = after.length - 1; column >= 0; column--) {
      lengths[row * width + column] =
        before[row] === after[column]
          ? lengths[(row + 1) * width + column + 1]! + 1
          : Math.max(
              lengths[(row + 1) * width + column]!,
              lengths[row * width + column + 1]!
            );
    }
  }

  const lines: string[] = [];
  let row = 0;
  let column = 0;

  while (row < before.length && column < after.length) {
    if (before[row] === after[column]) {
      lines.push(`  ${before[row]}`);
      row++;
      column++;
    } else if (
      lengths[(row + 1) * width + column]! >= lengths[row * width + column + 1]!
    ) {
      lines.push(removeAll[row++]!);
    } else {
      lines.push(addAll[column++]!);
    }
  }

  return [...lines, ...removeAll.slice(row), ...addAll.slice(column)];
};

/**
 * Diff of two JSON values, line by line, as `git diff` shows it: `- ` removed,
 * `+ ` added, `  ` unchanged. Unchanged lines far from a change become `…`.
 *
 * @param before - Current value; `undefined` for a creation.
 * @param after - Next value; `undefined` for a deletion.
 */
export const formatDiff = (before: unknown, after: unknown): string => {
  const beforeLines = toLines(before);
  const afterLines = toLines(after);
  const shortest = Math.min(beforeLines.length, afterLines.length);

  let start = 0;
  while (start < shortest && beforeLines[start] === afterLines[start]) start++;

  let end = 0;
  while (
    end < shortest - start &&
    beforeLines.at(-1 - end) === afterLines.at(-1 - end)
  ) {
    end++;
  }

  const keep = (line: string) => `  ${line}`;
  const lines = [
    ...beforeLines.slice(0, start).map(keep),
    ...diffBlocks(
      beforeLines.slice(start, beforeLines.length - end),
      afterLines.slice(start, afterLines.length - end)
    ),
    ...beforeLines.slice(beforeLines.length - end).map(keep),
  ];

  const isVisible = lines.map(() => false);
  lines.forEach((line, index) => {
    if (line.startsWith('  ')) return;
    isVisible.fill(
      true,
      Math.max(0, index - CONTEXT_LINES),
      index + CONTEXT_LINES + 1
    );
  });

  return lines
    .flatMap((line, index) => {
      if (isVisible[index]) return [line];
      return index === 0 || isVisible[index - 1] ? ['  …'] : [];
    })
    .join('\n');
};
