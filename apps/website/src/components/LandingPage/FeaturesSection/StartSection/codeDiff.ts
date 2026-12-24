/**
 * Diff of a file, for the `diff` code blocks. Lines that only move to another
 * indentation are kept, as with `git diff -w`.
 *
 * @param before - Code of the file before the change.
 * @param after - Code of the file after the change.
 */
export const getCodeDiff = (before: string, after: string): string => {
  const beforeLines = before.split('\n');
  const afterLines = after.split('\n');

  const isKept = (beforeIndex: number, afterIndex: number): boolean =>
    beforeLines[beforeIndex]!.trim() === afterLines[afterIndex]!.trim();

  // Most lines that can be kept from each pair of indexes
  const keptCounts = Array.from({ length: beforeLines.length + 1 }, () =>
    Array.from({ length: afterLines.length + 1 }, () => 0)
  );

  for (let row = beforeLines.length - 1; row >= 0; row--) {
    for (let column = afterLines.length - 1; column >= 0; column--) {
      keptCounts[row]![column] = isKept(row, column)
        ? keptCounts[row + 1]![column + 1]! + 1
        : Math.max(
            keptCounts[row + 1]![column]!,
            keptCounts[row]![column + 1]!
          );
    }
  }

  const diff: string[] = [];
  let row = 0;
  let column = 0;

  while (row < beforeLines.length || column < afterLines.length) {
    const isBeforeOver = row === beforeLines.length;
    const isAfterOver = column === afterLines.length;

    if (!isBeforeOver && !isAfterOver && isKept(row, column)) {
      diff.push(` ${afterLines[column]}`);
      row++;
      column++;
    } else if (
      isAfterOver ||
      // The removed lines come before the ones replacing them
      (!isBeforeOver &&
        keptCounts[row + 1]![column]! >= keptCounts[row]![column + 1]!)
    ) {
      diff.push(`-${beforeLines[row]}`);
      row++;
    } else {
      diff.push(`+${afterLines[column]}`);
      column++;
    }
  }

  return diff.join('\n');
};
