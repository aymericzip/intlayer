import { cn } from '@utils/cn';
import type { FC } from 'react';
import { hash2d } from '../Pattern/squarePattern.utils';

const COLUMN_COUNT = 10;

/** One square per point, each with its own shade as in the brand pattern. */
const SQUARES = Array.from({ length: 100 }, (_, index) => {
  const shade = hash2d(
    index % COLUMN_COUNT,
    Math.floor(index / COLUMN_COUNT),
    97
  );

  return { index, opacity: 0.6 + 0.4 * shade, delay: Math.round(shade * 240) };
});

type ScoreSquaresProps = {
  /** Number of squares filled, from 0 to 100. */
  value: number;
  /** The next squares blink while the value is still growing. */
  isGrowing?: boolean;
  className?: string;
};

/** Hundred squares filled up to a value. Decorative: show the value beside. */
export const ScoreSquares: FC<ScoreSquaresProps> = ({
  value,
  isGrowing = false,
  className,
}) => (
  <div aria-hidden className={cn('grid grid-cols-10 gap-1', className)}>
    {SQUARES.map(({ index, opacity, delay }) => {
      const isFilled = index < value;
      const isNext = isGrowing && !isFilled && index < value + COLUMN_COUNT;

      return (
        <span
          key={index}
          className={cn(
            'aspect-square bg-text transition-[opacity,scale] duration-500 ease-out motion-reduce:transition-none',
            isNext && 'animate-pulse motion-reduce:animate-none'
          )}
          style={{
            opacity: isFilled ? opacity : 0.1,
            scale: isFilled ? 1 : 0.55,
            transitionDelay: `${delay}ms`,
          }}
        />
      );
    })}
  </div>
);
