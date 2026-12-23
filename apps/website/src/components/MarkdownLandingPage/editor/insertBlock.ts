const FENCE = /^\s*(?:```|~~~)/;

/** Offsets of the end of each top-level block, a code fence being one block. */
export const getBlockEnds = (source: string): number[] => {
  const blockEnds: number[] = [];
  let isInFence = false;
  let lineStart = 0;
  let lastTextEnd: number | null = null;

  for (const line of source.split('\n')) {
    const lineEnd = lineStart + line.length;

    if (FENCE.test(line)) isInFence = !isInFence;

    if (line.trim() !== '' || isInFence) {
      lastTextEnd = lineEnd;
    } else if (lastTextEnd !== null) {
      blockEnds.push(lastTextEnd);
      lastTextEnd = null;
    }

    lineStart = lineEnd + 1;
  }

  if (lastTextEnd !== null) blockEnds.push(lastTextEnd);

  return blockEnds;
};

type InsertedBlock = {
  source: string;
  /** Range of the new block in the source. */
  start: number;
  end: number;
};

/**
 * Inserts a block after the one holding the caret, or at the end of the page
 * without a caret, separated from its neighbours by a blank line.
 */
export const insertBlock = (
  source: string,
  block: string,
  caret: number | null
): InsertedBlock => {
  const blockEnds = getBlockEnds(source);
  const insertionPoint =
    (caret === null
      ? undefined
      : blockEnds.find((blockEnd) => blockEnd >= caret)) ??
    blockEnds.at(-1) ??
    0;
  const before = source.slice(0, insertionPoint);
  const after = source.slice(insertionPoint).trim();
  const start = before === '' ? 0 : before.length + 2;

  return {
    source: [before, block, after].filter(Boolean).join('\n\n'),
    start,
    end: start + block.length,
  };
};
