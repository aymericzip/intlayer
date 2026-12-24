'use client';

import {
  SQUARE_CANVAS_CLASS_NAME,
  type SquareCanvasOptions,
  type SquareSeed,
} from '@components/Pattern/squareCanvas';
import {
  getRestingLevel,
  getSquareSparkle,
  hash2d,
} from '@components/Pattern/squarePattern.utils';
import { useSquareCanvas } from '@components/Pattern/useSquareCanvas';
import { cn } from '@utils/cn';
import { type CanvasHTMLAttributes, type FC, useMemo } from 'react';
import {
  getAppearanceProgress,
  getCellSize,
  getLightLevel,
  getNumberPlacement,
  isNumberSquare,
  NUMBER_COLUMN_COUNT,
} from './notFoundPattern.utils';

/** Space between two full squares, relative to their cell. */
const GAP_RATIO = 0.25;

/** Opacity of the number in the dark, then what the light adds to it. */
const NUMBER_OPACITY = 0.3;
const NUMBER_LIGHT_OPACITY = 0.6;

/** Opacity of the squares around the number: the text must stand out first. */
const AMBIENT_OPACITY = 0.5;

/** Intensity that the light and the pointer give to the squares around. */
const AMBIENT_LIGHT = 0.16;
const AMBIENT_POINTER = 0.35;

/** Opacity under which a square is too faint to be drawn. */
const MIN_VISIBLE_OPACITY = 0.01;

/** Time for the number to appear from one side to the other, in ms. */
const SWEEP_DURATION = 600;

/** Longest random delay added to it for each square, in ms. */
const MAX_SCATTER_DELAY = 500;

/** Shortest and longest time constants of a square fading out, in ms. */
const MIN_FADE_DURATION = 250;
const MAX_FADE_DURATION = 1100;

type NotFoundSquare = SquareSeed & {
  isInNumber: boolean;
  sparkle: number;
  /** Side of the square at its largest, in pixels. */
  fullSize: number;
  /** Position from the top start corner of the number, in squares. */
  numberColumn: number;
  numberRow: number;
  /** Intensity without any light around. */
  restingLevel: number;
  /** Time before it appears, in ms. */
  delay: number;
};

const createNotFoundOptions = (): SquareCanvasOptions<NotFoundSquare> => {
  const hasReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let startTime: number | null = null;

  return {
    cellSize: getCellSize,
    radius: 180,
    isReachableFromOutside: true,
    // About 30 frames per second: the light moves slowly.
    restingFrameInterval: 25,
    createSquare: ({ column, row, xRatio, yRatio, ...grid }) => {
      const { firstColumn, firstRow } = getNumberPlacement(grid);
      const numberColumn = column - firstColumn;
      const numberRow = row - firstRow;
      const sparkle = getSquareSparkle(column, row);

      return {
        isInNumber: isNumberSquare(numberColumn, numberRow),
        sparkle,
        fullSize: grid.cellSize * (1 - GAP_RATIO),
        numberColumn,
        numberRow,
        restingLevel: sparkle * getRestingLevel(xRatio, yRatio),
        delay:
          (numberColumn / NUMBER_COLUMN_COUNT) * SWEEP_DURATION +
          hash2d(column, row, 53) * MAX_SCATTER_DELAY,
        fadeDuration:
          MIN_FADE_DURATION +
          (MAX_FADE_DURATION - MIN_FADE_DURATION) * hash2d(column, row, 97),
      };
    },
    getAppearance: (square, pointerLevel, time) => {
      startTime ??= time;
      const elapsedTime = time - startTime;
      const lightLevel = hasReducedMotion
        ? 0
        : getLightLevel(square.numberColumn, square.numberRow, elapsedTime);

      if (square.isInNumber) {
        const progress = hasReducedMotion
          ? 1
          : getAppearanceProgress(elapsedTime - square.delay);
        const level = Math.min(1, lightLevel + pointerLevel);

        return {
          opacity:
            progress *
            (NUMBER_OPACITY * (0.6 + 0.6 * square.sparkle) +
              NUMBER_LIGHT_OPACITY * level),
          size: square.fullSize * progress * (0.8 + 0.2 * level),
        };
      }

      const level =
        square.restingLevel +
        square.sparkle *
          (lightLevel * AMBIENT_LIGHT + pointerLevel * AMBIENT_POINTER);
      const opacity = Math.min(1, level) * AMBIENT_OPACITY;
      if (opacity < MIN_VISIBLE_OPACITY) return { opacity: 0, size: 0 };

      return {
        opacity,
        size: square.fullSize * Math.min(1, 0.25 + 1.5 * level),
      };
    },
  };
};

/**
 * "404" drawn in small squares, that a light searches in the dark. The pointer
 * is a second light. Drawn in the text color of the element.
 */
export const NotFoundPattern: FC<CanvasHTMLAttributes<HTMLCanvasElement>> = ({
  className,
  ...props
}) => {
  const options = useMemo(() => createNotFoundOptions(), []);
  const canvasRef = useSquareCanvas(options);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      // Digits read from left to right in every language.
      dir="ltr"
      className={cn(
        SQUARE_CANVAS_CLASS_NAME,
        'text-foreground rtl:scale-x-100',
        className
      )}
      {...props}
    />
  );
};
