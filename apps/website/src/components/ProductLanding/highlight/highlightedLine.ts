export type HighlightedToken = {
  content: string;
  /** `--shiki-light` and `--shiki-dark` colours of the token. */
  style?: Record<string, string>;
};

export type HighlightedLine = readonly HighlightedToken[];

/** Tokens between two offsets of a line, the ones on an edge being cut. */
export const sliceLine = (
  line: HighlightedLine,
  start: number,
  end: number
): HighlightedToken[] => {
  let offset = 0;

  return line.flatMap(({ content, style }) => {
    const slice = content.slice(
      Math.max(0, start - offset),
      Math.max(0, end - offset)
    );
    offset += content.length;

    return slice === '' ? [] : [{ content: slice, style }];
  });
};
