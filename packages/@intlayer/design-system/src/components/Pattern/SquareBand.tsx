'use client';

import { cn } from '@utils/cn';
import type { CanvasHTMLAttributes, FC } from 'react';
import {
  SQUARE_CANVAS_CLASS_NAME,
  type SquareCanvasOptions,
  type SquareSeed,
} from './squareCanvas';
import {
  getBandOpacity,
  getSquareClearing,
  hash2d,
} from './squarePattern.utils';
import { useSquareCanvas } from './useSquareCanvas';

/** Distance between two squares, and space left between them, in pixels. */
const CELL_SIZE = 7;
const GAP = 2;

/** Opacity under which a square is too faint to be drawn. */
const MIN_VISIBLE_OPACITY = 0.05;

/** Share of its opacity that a square loses at the lowest of its shimmer. */
const SHIMMER_DEPTH = 0.35;

/** Shortest and longest shimmer cycles of a square, in ms. */
const MIN_SHIMMER_DURATION = 3500;
const MAX_SHIMMER_DURATION = 8000;

/** Shortest and longest time constants of a square coming back, in ms. */
const MIN_RETURN_DURATION = 250;
const MAX_RETURN_DURATION = 900;

type BandSquare = SquareSeed & {
  opacity: number;
  /** Share of its opacity lost under the pointer. */
  clearing: number;
  /** Start of the shimmer in its cycle, in [0, 1). */
  phase: number;
  shimmerDuration: number;
};

const BAND_OPTIONS: SquareCanvasOptions<BandSquare> = {
  cellSize: CELL_SIZE,
  radius: 150,
  isReachableFromOutside: false,
  // A square changes by about one shade of gray in that time.
  restingFrameInterval: 160,
  createSquare: ({ column, row, xRatio, yRatio }) => {
    const opacity = getBandOpacity(column, row, xRatio, yRatio);
    if (opacity < MIN_VISIBLE_OPACITY) return null;

    return {
      opacity,
      clearing: getSquareClearing(column, row),
      phase: hash2d(column, row, 97),
      shimmerDuration:
        MIN_SHIMMER_DURATION +
        (MAX_SHIMMER_DURATION - MIN_SHIMMER_DURATION) *
          hash2d(column, row, 193),
      fadeDuration:
        MIN_RETURN_DURATION +
        (MAX_RETURN_DURATION - MIN_RETURN_DURATION) * hash2d(column, row, 211),
    };
  },
  getAppearance: (
    { opacity, clearing, phase, shimmerDuration },
    pointerLevel,
    time
  ) => {
    const cycle = 2 * Math.PI * (time / shimmerDuration + phase);
    const dimming = (SHIMMER_DEPTH * (1 + Math.sin(cycle))) / 2;

    return {
      opacity: opacity * (1 - dimming) * (1 - clearing * pointerLevel),
      size: CELL_SIZE - GAP,
    };
  },
};

/**
 * Mosaic of small squares to put behind a title. It shimmers slowly, and clears
 * up under the pointer. Drawn in the text color of the element.
 */
export const SquareBand: FC<CanvasHTMLAttributes<HTMLCanvasElement>> = ({
  className,
  ...props
}) => {
  const canvasRef = useSquareCanvas(BAND_OPTIONS);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(SQUARE_CANVAS_CLASS_NAME, 'text-border', className)}
      {...props}
    />
  );
};
