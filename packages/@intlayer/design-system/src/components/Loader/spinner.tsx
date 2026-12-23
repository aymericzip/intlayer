import { cn } from '@utils/cn';
import type { FC, SVGProps } from 'react';
import {
  getSpinnerSquares,
  SPINNER_SIZE,
  WAVE_DURATION,
} from './spinner.utils';

const SPINNER_SQUARES = getSpinnerSquares();

/** The squares swell on the first part of the wave, then rest. */
const WAVE_TIMING = {
  dur: `${WAVE_DURATION}s`,
  calcMode: 'spline',
  keyTimes: '0; 0.3; 0.75; 1',
  keySplines: '0.33 0 0.2 1; 0.4 0 0.6 1; 0 0 1 1',
  repeatCount: 'indefinite',
} as const;

/**
 * Animated grid of squares, crossed by a wave that makes them grow and light
 * up. It echoes the square patterns of the page titles.
 *
 * The color comes from the text color, and the size from `className`.
 *
 * @example
 * ```tsx
 * <Spinner className="size-8 text-error" />
 * ```
 */
export const Spinner: FC<SVGProps<SVGSVGElement>> = ({
  className,
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={SPINNER_SIZE}
    height={SPINNER_SIZE}
    viewBox={`0 0 ${SPINNER_SIZE} ${SPINNER_SIZE}`}
    fill="none"
    stroke="currentColor"
    strokeLinecap="square"
    role="img"
    aria-label="Spinner"
    className={cn('size-full', className)}
    {...props}
  >
    {SPINNER_SQUARES.map(({ x, y, begin }) => (
      /* A dot with square caps: its stroke width is the side of the square */
      <path
        key={`${x}-${y}`}
        d={`M${x} ${y}h.01`}
        strokeWidth={2.5}
        strokeOpacity={0.15}
      >
        <animate
          attributeName="stroke-width"
          values="2.5; 6.5; 2.5; 2.5"
          begin={`${begin}s`}
          {...WAVE_TIMING}
        />
        <animate
          attributeName="stroke-opacity"
          values="0.15; 0.8; 0.15; 0.15"
          begin={`${begin}s`}
          {...WAVE_TIMING}
        />
      </path>
    ))}
  </svg>
);
