/** Deterministic 2D hash in [0, 1), so the pattern is stable across redraws. */
export const hash2d = (x: number, y: number, seed: number): number => {
  let hash =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(seed, 1442695041);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
};

/** Smooth value noise in [0, 1): clusters the squares into patches. */
export const valueNoise = (x: number, y: number, seed: number): number => {
  const column = Math.floor(x);
  const row = Math.floor(y);
  const xFraction = x - column;
  const yFraction = y - row;
  const u = xFraction * xFraction * (3 - 2 * xFraction);
  const v = yFraction * yFraction * (3 - 2 * yFraction);
  const topLeft = hash2d(column, row, seed);
  const topRight = hash2d(column + 1, row, seed);
  const bottomLeft = hash2d(column, row + 1, seed);
  const bottomRight = hash2d(column + 1, row + 1, seed);
  return (
    topLeft +
    (topRight - topLeft) * u +
    (bottomLeft - topLeft) * v +
    (topLeft - topRight - bottomLeft + bottomRight) * u * v
  );
};

/** Intensity cap: the squares never reach the full ink color. */
export const MAX_SQUARE_LEVEL = 0.8;

/** Irregularity of a square: patches of noise, with some squares dimmed. */
export const getSquareSparkle = (column: number, row: number): number =>
  (0.35 + valueNoise(column / 4, row / 3, 1337)) *
  (hash2d(column, row, 7331) < 0.84 ? 1 : 0.45);

/**
 * Intensity of a square without any pointer around, before the sparkle.
 * The squares gather in the bottom corners and leave the center to the text.
 *
 * @param xRatio - Horizontal position in the pattern, in [0, 1].
 * @param yRatio - Vertical position in the pattern, in [0, 1].
 */
export const getRestingLevel = (xRatio: number, yRatio: number): number =>
  0.6 * Math.abs(2 * xRatio - 1) ** 3 * yRatio ** 1.5;

/** Sides of the pattern that hold squares, in reading direction. */
export type SquarePatternSide = 'both' | 'start' | 'end';

/** Part of the width that stays blank, then where the squares are opaque. */
const SIDE_BLANK_RATIO = 0.45;
const SIDE_OPAQUE_RATIO = 0.7;

/**
 * Opacity factor that keeps the other side blank, pointer effect included.
 *
 * @param xRatio - Position in reading direction, in [0, 1].
 */
export const getSideVisibility = (
  side: SquarePatternSide,
  xRatio: number
): number => {
  if (side === 'both') return 1;

  const distance = side === 'end' ? xRatio : 1 - xRatio;
  const visibility =
    (distance - SIDE_BLANK_RATIO) / (SIDE_OPAQUE_RATIO - SIDE_BLANK_RATIO);
  return Math.min(1, Math.max(0, visibility));
};

/** Intensity added by the pointer: 1 under it, 0 from `radius` onwards. */
export const getPointerLevel = (distance: number, radius: number): number =>
  distance >= radius ? 0 : (Math.cos((distance / radius) * Math.PI) + 1) / 2;

/** Side of a square relative to its largest size: it grows with the level. */
export const getSquareGrowth = (level: number): number =>
  0.22 + 0.78 * Math.min(1, level * 2.4) ** 0.6;

/**
 * Opacity of a square of the title band, before its shimmer. The squares are
 * dense at the end and fade toward the title, faster at the top than below.
 */
export const getBandOpacity = (
  column: number,
  row: number,
  xRatio: number,
  yRatio: number
): number => {
  const density = 0.72 * xRatio ** 1.15;
  const mask = yRatio ** (0.35 + 2.5 * (1 - xRatio));
  const noise = valueNoise(column / 5, row / 2, 1337);
  const grain = hash2d(column, row, 7331) < 0.86 ? 1 : 0.4;

  return Math.min(1, density * mask * (0.55 + 0.9 * noise) * grain * 1.9);
};

/** Share of the band squares that disappear under the pointer. */
const REMOVED_SQUARE_SHARE = 0.75;

/** Share of their opacity that the other squares lose under the pointer. */
const DIMMED_SQUARE_CLEARING = 0.7;

/** Share of its opacity that a square loses under the pointer: 1 removes it. */
export const getSquareClearing = (column: number, row: number): number =>
  hash2d(column, row, 389) < REMOVED_SQUARE_SHARE ? 1 : DIMMED_SQUARE_CLEARING;
