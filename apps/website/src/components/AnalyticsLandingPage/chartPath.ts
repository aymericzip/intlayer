type ChartSize = { width: number; height: number };

/**
 * Resamples values to another length by linear interpolation, so that two
 * series of different sizes can be animated into each other.
 */
export const resample = (
  values: readonly number[],
  length: number
): number[] => {
  if (values.length === 0) return Array.from({ length }, () => 0);

  const scale = length > 1 ? (values.length - 1) / (length - 1) : 0;

  return Array.from({ length }, (_, index) => {
    const position = index * scale;
    const lowerIndex = Math.floor(position);
    const lower = values[lowerIndex];
    const upper = values[Math.min(values.length - 1, lowerIndex + 1)];

    return lower + (upper - lower) * (position - lowerIndex);
  });
};

/**
 * Slopes of a curve that never goes past its points: flat on each peak and
 * dip, harmonic mean elsewhere.
 */
const getTangents = (heights: readonly number[], step: number): number[] => {
  const slopes = heights
    .slice(1)
    .map((height, index) => (height - heights[index]) / step);

  return heights.map((_, index) => {
    const before = slopes[index - 1] ?? slopes[index] ?? 0;
    const after = slopes[index] ?? before;

    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
};

/**
 * Smooth SVG path through evenly spaced ratios.
 *
 * @param ratios - Heights from 0 (bottom) to 1 (top).
 * @returns The line, and the same line closed along the bottom.
 */
export const getChartPaths = (
  ratios: readonly number[],
  { width, height }: ChartSize
): { line: string; area: string } => {
  const step = width / Math.max(1, ratios.length - 1);
  const heights = ratios.map((ratio) => (1 - ratio) * height);
  const tangents = getTangents(heights, step);
  const round = (value: number): number => Math.round(value * 100) / 100;

  const curves = heights.slice(1).map((pointY, index) => {
    const previousX = index * step;
    const pointX = previousX + step;
    const offset = step / 3;

    return `C${round(previousX + offset)},${round(heights[index] + tangents[index] * offset)} ${round(pointX - offset)},${round(pointY - tangents[index + 1] * offset)} ${round(pointX)},${round(pointY)}`;
  });
  const line = `M0,${round(heights[0] ?? height)} ${curves.join(' ')}`;

  return { line, area: `${line} L${width},${height} L0,${height} Z` };
};
