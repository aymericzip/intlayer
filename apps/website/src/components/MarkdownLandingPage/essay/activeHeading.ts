export type HeadingPosition = {
  id: string;
  /** Distance to the top of the viewport. */
  top: number;
};

/** Id of the last title above the reading line, or of the first title. */
export const getActiveHeadingId = (
  positions: readonly HeadingPosition[],
  readingLine: number
): string =>
  (positions.findLast(({ top }) => top <= readingLine) ?? positions[0])?.id ??
  '';
