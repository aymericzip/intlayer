'use client';

import { cn } from '@utils/cn';
import { type CanvasHTMLAttributes, type FC, useMemo } from 'react';
import {
  SQUARE_CANVAS_CLASS_NAME,
  type SquareCanvasOptions,
  type SquareSeed,
} from './squareCanvas';
import {
  getRestingLevel,
  getSideVisibility,
  getSquareGrowth,
  getSquareSparkle,
  hash2d,
  MAX_SQUARE_LEVEL,
  type SquarePatternSide,
} from './squarePattern.utils';
import { useSquareCanvas } from './useSquareCanvas';

export type { SquarePatternSide };

/** Opacity of the whole pattern: the text must stand out first. */
const PATTERN_OPACITY = 0.62;

/** Intensity right under the pointer: gray text stays readable over it. */
const POINTER_INTENSITY = 0.22;

/** Intensity under which a square is too faint to be drawn. */
const MIN_VISIBLE_LEVEL = 0.02;

/** Shortest and longest time constants of a square fading out, in ms. */
const MIN_FADE_DURATION = 200;
const MAX_FADE_DURATION = 900;

type PatternSquare = SquareSeed & {
  sparkle: number;
  /** Opacity factor of its side of the pattern, in (0, 1]. */
  visibility: number;
  /** Intensity without any pointer around. */
  restingLevel: number;
};

type SquarePatternProps = {
  /** Distance between two squares, in pixels. */
  cellSize?: number;
  /** Space between two full squares, in pixels. */
  gap?: number;
  /** Distance at which the pointer stops lighting up squares, in pixels. */
  radius?: number;
  /** Where the squares are drawn, the other side stays blank. */
  side?: SquarePatternSide;
} & CanvasHTMLAttributes<HTMLCanvasElement>;

/**
 * Brand pattern of small squares that light up around the pointer, then fade
 * out at their own pace. Drawn in the text color of the element.
 */
export const SquarePattern: FC<SquarePatternProps> = ({
  cellSize = 14,
  gap = 4,
  radius = 200,
  side = 'both',
  className,
  ...props
}) => {
  const options = useMemo<SquareCanvasOptions<PatternSquare>>(
    () => ({
      cellSize,
      radius,
      isReachableFromOutside: true,
      createSquare: ({ column, row, xRatio, yRatio }) => {
        const visibility = getSideVisibility(side, xRatio);
        if (visibility === 0) return null;

        const sparkle = getSquareSparkle(column, row);

        return {
          sparkle,
          visibility,
          restingLevel: sparkle * getRestingLevel(xRatio, yRatio),
          fadeDuration:
            MIN_FADE_DURATION +
            (MAX_FADE_DURATION - MIN_FADE_DURATION) * hash2d(column, row, 97),
        };
      },
      getAppearance: ({ sparkle, visibility, restingLevel }, pointerLevel) => {
        const level = Math.min(
          MAX_SQUARE_LEVEL,
          restingLevel + pointerLevel * POINTER_INTENSITY * sparkle
        );
        if (level < MIN_VISIBLE_LEVEL) return { opacity: 0, size: 0 };

        return {
          opacity: level * PATTERN_OPACITY * visibility,
          size: (cellSize - gap) * getSquareGrowth(level),
        };
      },
    }),
    [cellSize, gap, radius, side]
  );
  const canvasRef = useSquareCanvas(options);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(SQUARE_CANVAS_CLASS_NAME, 'text-foreground', className)}
      {...props}
    />
  );
};
