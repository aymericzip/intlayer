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
