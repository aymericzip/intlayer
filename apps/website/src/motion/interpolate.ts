export const clamp = (minimum: number, maximum: number, value: number) =>
  Math.min(maximum, Math.max(minimum, value));

/** Mixes two numbers, or two strings of the same unit (`-3%` and `0%`). */
const mix = (
  from: number | string,
  to: number | string,
  progress: number
): number | string => {
  if (typeof from === 'number' && typeof to === 'number') {
    return from + (to - from) * progress;
  }

  const start = Number.parseFloat(String(from));
  const end = Number.parseFloat(String(to));
  const unit = String(to).replace(/^[-+.\d]+/, '');

  return `${start + (end - start) * progress}${unit}`;
};

/**
 * Maps a value from an ascending input range to the output range, without
 * going past its ends.
 */
export const interpolate = (
  value: number,
  inputRange: readonly number[],
  outputRange: readonly (number | string)[]
): number | string => {
  const lastSegment = inputRange.length - 2;
  let segment = 0;

  while (segment < lastSegment && value >= inputRange[segment + 1]) {
    segment += 1;
  }

  const start = inputRange[segment];
  const length = inputRange[segment + 1] - start;
  const progress =
    length === 0 ? Number(value >= start) : (value - start) / length;

  return mix(
    outputRange[segment],
    outputRange[segment + 1],
    clamp(0, 1, progress)
  );
};
