/** Share of the way between two steps during which the scene stays still. */
const REST_SHARE = 0.22;

export const smoothStep = (value: number): number =>
  value * value * (3 - 2 * value);

export const clamp = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * Position where the scene of a step starts, halfway from the previous step:
 * the point where the story already rounds to this step.
 */
export const getStepStart = (stepIndex: number): number =>
  Math.max(0, stepIndex - 0.5);

/**
 * Converts a scroll position into a story position.
 *
 * @param centers - Vertical center of each step, in page pixels, ascending.
 * @param viewportCenter - Center of the viewport, in page pixels.
 * @returns A number from 0 to `centers.length - 1`, resting on whole steps.
 */
export const getStoryPosition = (
  centers: readonly number[],
  viewportCenter: number
): number => {
  const lastIndex = centers.length - 1;
  const nextIndex = centers.findIndex((center) => center > viewportCenter);

  if (nextIndex === 0 || lastIndex < 0) return 0;
  if (nextIndex === -1) return lastIndex;

  const previousCenter = centers[nextIndex - 1];
  const share =
    (viewportCenter - previousCenter) / (centers[nextIndex] - previousCenter);

  return (
    nextIndex -
    1 +
    smoothStep(clamp((share - REST_SHARE) / (1 - 2 * REST_SHARE)))
  );
};

/** Share of a part already scrolled when a click opens it. */
const OPENED_SHARE = 0.1;

const getTotal = (heights: readonly number[]): number =>
  heights.reduce((total, height) => total + height, 0);

/**
 * Part of a step reached by the scroll.
 *
 * @param progress - Progress through the step, from 0 to 1.
 * @param partHeights - Scroll taken by each part, in any unit.
 */
export const getPartIndex = (
  progress: number,
  partHeights: readonly number[]
): number => {
  const scrolledHeight = clamp(progress) * getTotal(partHeights);
  const partIndex = partHeights.findIndex(
    (_height, index) =>
      scrolledHeight < getTotal(partHeights.slice(0, index + 1))
  );

  return partIndex === -1 ? partHeights.length - 1 : partIndex;
};

/** Progress shortly after the start of a part: the reverse of `getPartIndex`. */
export const getPartProgress = (
  partIndex: number,
  partHeights: readonly number[]
): number =>
  (getTotal(partHeights.slice(0, partIndex)) +
    (partHeights[partIndex] ?? 0) * OPENED_SHARE) /
  getTotal(partHeights);
