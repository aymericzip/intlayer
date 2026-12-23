import { hash2d } from '../Pattern/squarePattern.utils';

/** Number of squares on each side of the spinner. */
const GRID_SIZE = 4;

/** Distance between the centers of two squares, in SVG units. */
const CELL_SIZE = 10;

/** Side of the spinner view box, in SVG units. */
export const SPINNER_SIZE = GRID_SIZE * CELL_SIZE;

/** Duration of one wave, in seconds. */
export const WAVE_DURATION = 1.6;

/** Part of the wave spent crossing the grid, then its irregularity. */
const TRAVEL_RATIO = 0.55;
const JITTER_RATIO = 0.2;

/** Square of the spinner, placed by its center. */
export type SpinnerSquare = {
  x: number;
  y: number;
  /** Start of the animation in seconds: negative, so it is already running. */
  begin: number;
};

/**
 * Squares of the spinner. The wave goes from the bottom left corner to the top
 * right one, with a deterministic jitter so that server and client agree.
 */
export const getSpinnerSquares = (): SpinnerSquare[] =>
  Array.from({ length: GRID_SIZE ** 2 }, (_, index) => {
    const column = index % GRID_SIZE;
    const row = Math.floor(index / GRID_SIZE);
    const distance = (column + GRID_SIZE - 1 - row) / (2 * (GRID_SIZE - 1));
    const delayRatio =
      distance * TRAVEL_RATIO + hash2d(column, row, 7331) * JITTER_RATIO;

    return {
      x: (column + 0.5) * CELL_SIZE,
      y: (row + 0.5) * CELL_SIZE,
      begin: Number(((delayRatio - 1) * WAVE_DURATION).toFixed(3)),
    };
  });
