'use client';

import { cn } from '@utils/cn';
import { squashIndicator } from '@utils/squashIndicator';
import { type FC, type HTMLAttributes, useEffect, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useCarousel } from './CarouselContext';

type CarouselDotProps = {
  index: number;
};

/** Dot selecting a slide. It stretches to an oval on hover, its neighbors slightly. */
const CarouselDot: FC<CarouselDotProps> = ({ index }) => {
  const { selectedIndex, setSelectedIndex } = useCarousel();
  const { goToSlide } = useIntlayer('carousel');
  const isSelected = index === selectedIndex;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        setSelectedIndex(index);
      }}
      aria-label={goToSlide({ index: index + 1 }).value}
      aria-current={isSelected ? 'true' : undefined}
      className={cn(
        'group/dot flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[width] duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 motion-reduce:transition-none',
        // Hit zone of 44px high, without changing the layout nor the focus ring
        'relative after:absolute after:inset-x-0 after:-inset-y-2.5',
        // Neighbors of the hovered dot; a touch would leave them stretched
        'pointer-fine:[&:has(+button:hover)>span]:w-2.5 pointer-fine:[&:hover+button>span]:w-2.5',
        isSelected ? 'w-8' : 'w-6'
      )}
    >
      <span
        className={cn(
          // Stretches within the fixed width of the button, so nothing shifts
          'h-2 rounded-full transition-[width,background-color] duration-300 ease-in-out motion-reduce:transition-none',
          isSelected
            ? 'w-4 bg-transparent'
            : 'w-2 bg-text/20 group-hover/dot:w-4 group-hover/dot:bg-text/40'
        )}
      />
    </button>
  );
};

/** Pill sliding over the dots to the selected one. */
const CarouselPill: FC = () => {
  const { selectedIndex } = useCarousel();
  const pillRef = useRef<HTMLSpanElement>(null);
  const previousIndexRef = useRef(selectedIndex);

  useEffect(() => {
    if (previousIndexRef.current === selectedIndex) return;

    previousIndexRef.current = selectedIndex;
    if (!pillRef.current) return;

    const animation = squashIndicator(pillRef.current, 'move', 'horizontal');

    return () => animation?.cancel();
  }, [selectedIndex]);

  return (
    <span
      ref={pillRef}
      aria-hidden="true"
      data-testid="carousel-indicator"
      className="pointer-events-none absolute top-2 h-2 w-6 rounded-full bg-text transition-[left] duration-300 ease-in-out motion-reduce:transition-none"
      // Each dot is 6 units wide, the selected one 8
      style={{ left: `calc(var(--spacing) * ${selectedIndex * 6 + 1})` }}
    />
  );
};

export type CarouselDotsProps = HTMLAttributes<HTMLDivElement>;

/** One dot per slide, with the pill marking the selected one. */
export const CarouselDots: FC<CarouselDotsProps> = ({
  className,
  ...props
}) => {
  const { totalItems } = useCarousel();

  return (
    <div className={cn('relative flex items-center', className)} {...props}>
      {Array.from({ length: totalItems }, (_, index) => (
        <CarouselDot key={index} index={index} />
      ))}
      <CarouselPill />
    </div>
  );
};
