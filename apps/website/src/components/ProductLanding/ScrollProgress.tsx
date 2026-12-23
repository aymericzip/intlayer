import { cn } from '@intlayer/design-system/utils';
import { m, type MotionValue } from 'framer-motion';
import type { FC } from 'react';

type ScrollProgressProps = {
  /** From 0 to 1. */
  progress: MotionValue<number>;
  isVertical?: boolean;
  className?: string;
};

/** Thin bar showing how far a pinned section has been scrolled. */
export const ScrollProgress: FC<ScrollProgressProps> = ({
  progress,
  isVertical = false,
  className,
}) => (
  <div
    aria-hidden
    className={cn(
      'overflow-hidden bg-border',
      isVertical ? 'w-0.5 rounded-full' : 'h-0.5',
      className
    )}
  >
    <m.div
      className={cn(
        'size-full bg-text',
        isVertical ? 'origin-top' : 'origin-left rtl:origin-right'
      )}
      style={isVertical ? { scaleY: progress } : { scaleX: progress }}
    />
  </div>
);
