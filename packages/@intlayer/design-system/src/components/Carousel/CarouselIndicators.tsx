'use client';

import { cn } from '@utils/cn';
import type { FC, HTMLAttributes } from 'react';
import { CarouselArrow } from './CarouselArrow';
import { useCarousel } from './CarouselContext';
import { CarouselDots } from './CarouselDots';

export type CarouselIndicatorsProps = HTMLAttributes<HTMLDivElement> & {
  disableKeyboardShortcuts?: boolean;
};

/** Controls of the carousel: the dots between the two arrows. */
export const CarouselIndicators: FC<CarouselIndicatorsProps> = ({
  className,
  disableKeyboardShortcuts = false,
  ...props
}) => {
  const { totalItems } = useCarousel();

  if (totalItems <= 1) return null;

  return (
    <div
      className={cn(
        'absolute bottom-0 left-1/2 z-50 flex -translate-x-1/2 flex-row items-center',
        className
      )}
      // Slides and ←/→ shortcuts move physically, so the controls must too
      dir="ltr"
      {...props}
    >
      <CarouselArrow
        direction="previous"
        disableKeyboardShortcuts={disableKeyboardShortcuts}
      />
      <CarouselDots />
      <CarouselArrow
        direction="next"
        disableKeyboardShortcuts={disableKeyboardShortcuts}
      />
    </div>
  );
};
