'use client';

import { Button } from '@components/Button';
import { ChevronLeft, ChevronRight } from '@components/Icons';
import { KeyboardShortcut } from '@components/KeyboardShortcut';
import { Popover } from '@components/Popover';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useCarousel } from './CarouselContext';

export type CarouselArrowProps = {
  direction: 'previous' | 'next';
  disableKeyboardShortcuts?: boolean;
};

/** Button moving the carousel by one slide, with its keyboard shortcut. */
export const CarouselArrow: FC<CarouselArrowProps> = ({
  direction,
  disableKeyboardShortcuts = false,
}) => {
  const { selectedIndex, totalItems, handlePrev, handleNext } = useCarousel();
  const { previousSlide, nextSlide } = useIntlayer('carousel');

  const isPrevious = direction === 'previous';
  const identifier = isPrevious ? 'carousel-prev' : 'carousel-next';
  const label = isPrevious ? previousSlide.value : nextSlide.value;
  const handleMove = isPrevious ? handlePrev : handleNext;

  return (
    <Popover identifier={identifier}>
      <Button
        variant="hoverable"
        color="foreground"
        label={label}
        roundedSize="full"
        onClick={(event) => {
          event.stopPropagation();
          handleMove();
        }}
        Icon={isPrevious ? ChevronLeft : ChevronRight}
        size="icon-md"
        disabled={selectedIndex === (isPrevious ? 0 : totalItems - 1)}
      />

      <Popover.Detail identifier={identifier}>
        <div className="flex items-center gap-2 p-2">
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {label}
          </span>
          <KeyboardShortcut
            shortcut={isPrevious ? 'ArrowLeft' : 'ArrowRight'}
            disabled={disableKeyboardShortcuts}
            size="sm"
            onTriggered={handleMove}
          />
        </div>
      </Popover.Detail>
    </Popover>
  );
};
