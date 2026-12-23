const DAYS_PER_WEEK = 7;

/** Repeatable noise between 0 and 1. */
export const getNoise = (seed: number): number => {
  const wave = Math.sin(seed * 12.9898) * 43_758.5453;

  return wave - Math.floor(wave);
};

/**
 * Relative traffic of a day: growth over the years, quieter weekends, and a
 * bit of noise.
 *
 * @param daysAgo - 0 for today.
 */
export const getDayWeight = (daysAgo: number): number => {
  const growth = Math.exp(-daysAgo / 420);
  const isWeekend =
    daysAgo % DAYS_PER_WEEK === 3 || daysAgo % DAYS_PER_WEEK === 4;

  return (
    growth * (isWeekend ? 0.72 : 1) * (0.88 + getNoise(daysAgo + 1) * 0.24)
  );
};
