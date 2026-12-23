/**
 * Splits a whole number between weights, so that the parts always add up to
 * it (largest remainder method).
 *
 * @param total - Whole number to split.
 * @param weights - Relative size of each part.
 */
export const apportion = (
  total: number,
  weights: readonly number[]
): number[] => {
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  if (weightSum === 0) return weights.map(() => 0);

  const shares = weights.map((weight) => (total * weight) / weightSum);
  const parts = shares.map(Math.floor);
  const missing = total - parts.reduce((sum, part) => sum + part, 0);

  shares
    .map((share, index) => ({ index, remainder: share - parts[index] }))
    .sort((first, second) => second.remainder - first.remainder)
    .slice(0, missing)
    .forEach(({ index }) => {
      parts[index] += 1;
    });

  return parts;
};
