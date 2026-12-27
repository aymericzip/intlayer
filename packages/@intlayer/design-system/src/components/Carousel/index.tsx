'use client';

import { Button } from '@components/Button';
import { ChevronLeft, ChevronRight } from '@components/Icons';
import { KeyboardShortcut } from '@components/KeyboardShortcut';
import { Popover } from '@components/Popover';
import { cn } from '@utils/cn';
import { squashIndicator } from '@utils/squashIndicator';
import {
  Children,
  createContext,
  type FC,
  type HTMLAttributes,
  isValidElement,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type TouchEventHandler,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';

// ------------------------------------------------------------------
// Configuration
// ------------------------------------------------------------------
const SWIPE_THRESHOLD_DIVISOR = 5;
const TRANSITION_DELAY_MS = 50;
const CONTAINER_VERTICAL_PADDING_PX = 40;
const CONTAINER_MIN_HEIGHT_PX = 400;

/**
 * Border-box height carried by a `ResizeObserverEntry`, equivalent to
 * `offsetHeight` but already computed by the browser during layout, so reading
 * it never forces a reflow.
 */
const getEntryBlockSize = (entry: ResizeObserverEntry): number =>
  entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;

// ------------------------------------------------------------------
// Context Definition
// ------------------------------------------------------------------
type CarouselContextValue = {
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
  totalItems: number;
  handlePrev: () => void;
  handleNext: () => void;
};

const CarouselContext = createContext<CarouselContextValue | null>(null);

const useCarousel = () => {
  const context = useContext(CarouselContext);
  if (!context) {
    throw new Error('useCarousel must be used within a Carousel');
  }
  return context;
};

// ------------------------------------------------------------------
// Helper Functions
// ------------------------------------------------------------------
const getCardStyle = (distance: number, isFaded: boolean) => {
  switch (distance) {
    case 0:
      return 'opacity-100 z-40';
    case 1:
      return cn('z-30 cursor-pointer', isFaded && 'opacity-75');
    case 2:
      return cn('pointer-events-none z-20', isFaded && 'opacity-50');
    default:
      return 'opacity-0 z-10 pointer-events-none';
  }
};

const getCardScale = (index: number, displayedIndex: number) => {
  const diff = Math.abs(index - displayedIndex);
  switch (diff) {
    case 0:
      return 1;
    case 1:
      return 0.9;
    case 2:
      return 0.8;
    default:
      return 0.7;
  }
};

// This allows the calculation to work on SSR without hydration mismatch.
// Your original logic: (3 * screenWidth) / 10  === 30% of viewport width
const getCardPositionX = (
  index: number,
  displayedIndex: number,
  containerWidth: number
) => {
  const diff = index - displayedIndex;
  const gapPercentage = containerWidth < 600 ? 0.15 : 0.3; // Dropped to 15% for a tighter cluster
  const step = Math.min(containerWidth * gapPercentage, 300);

  // The 'px' here is mandatory
  return `${diff * step}px`;
};

// ------------------------------------------------------------------
// Sub-Component: Item
// ------------------------------------------------------------------
type CarouselItemProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

const CarouselItem: FC<CarouselItemProps> & { isCarouselItem: true } =
  Object.assign(
    ({ children, className, ...props }: CarouselItemProps) => (
      <div className={cn('size-full', className)} {...props}>
        {children}
      </div>
    ),
    { isCarouselItem: true as const }
  );

// ------------------------------------------------------------------
// Sub-Component: Indicators (Controller)
// ------------------------------------------------------------------
type CarouselIndicatorsProps = HTMLAttributes<HTMLDivElement> & {
  disableKeyboardShortcuts?: boolean;
};

const CarouselIndicators: FC<CarouselIndicatorsProps> = ({
  className,
  disableKeyboardShortcuts = false,
  ...props
}) => {
  const {
    selectedIndex,
    setSelectedIndex,
    totalItems,
    handlePrev,
    handleNext,
  } = useCarousel();
  const { goToSlide, previousSlide, nextSlide } = useIntlayer('carousel');
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const previousIndexRef = useRef(selectedIndex);

  useEffect(() => {
    if (previousIndexRef.current === selectedIndex) return;

    previousIndexRef.current = selectedIndex;
    if (!indicatorRef.current) return;

    const animation = squashIndicator(
      indicatorRef.current,
      'move',
      'horizontal'
    );

    return () => animation?.cancel();
  }, [selectedIndex]);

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
      <Popover identifier="carousel-prev">
        <Button
          variant="hoverable"
          color="foreground"
          label={previousSlide.value}
          roundedSize="full"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          Icon={ChevronLeft}
          size="icon-md"
          disabled={selectedIndex === 0}
        />

        <Popover.Detail identifier="carousel-prev">
          <div className="flex items-center gap-2 p-2">
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {previousSlide.value}
            </span>
            <KeyboardShortcut
              shortcut="ArrowLeft"
              disabled={disableKeyboardShortcuts}
              size="sm"
              onTriggered={handlePrev}
            />
          </div>
        </Popover.Detail>
      </Popover>

      <div className="relative flex items-center">
        {Array.from({ length: totalItems }).map((_, index) => {
          const isActive = index === selectedIndex;
          return (
            <button
              key={index}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex(index);
              }}
              aria-label={goToSlide({ index: index + 1 }).value}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'group/dot flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[width] duration-300 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 motion-reduce:transition-none',
                isActive ? 'w-8' : 'w-6'
              )}
            >
              <span
                className={cn(
                  'size-2 rounded-full transition-colors duration-300 motion-reduce:transition-none',
                  isActive
                    ? 'bg-transparent'
                    : 'bg-text/20 group-hover/dot:bg-text/40'
                )}
              />
            </button>
          );
        })}
        {/* Slides over the dots: each is 6 units wide, the selected one 8 */}
        <span
          ref={indicatorRef}
          aria-hidden="true"
          data-testid="carousel-indicator"
          className="pointer-events-none absolute top-2 h-2 w-6 rounded-full bg-text transition-[left] duration-300 ease-in-out motion-reduce:transition-none"
          style={{ left: `calc(var(--spacing) * ${selectedIndex * 6 + 1})` }}
        />
      </div>

      <Popover identifier="carousel-next">
        <Button
          variant="hoverable"
          color="foreground"
          roundedSize="full"
          label={nextSlide.value}
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          Icon={ChevronRight}
          size="icon-md"
          disabled={selectedIndex === totalItems - 1}
        />

        <Popover.Detail identifier="carousel-next">
          <div className="flex items-center gap-2 p-2">
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {nextSlide.value}
            </span>
            <KeyboardShortcut
              shortcut="ArrowRight"
              size="sm"
              onTriggered={handleNext}
              disabled={disableKeyboardShortcuts}
            />
          </div>
        </Popover.Detail>
      </Popover>
    </div>
  );
};

// ------------------------------------------------------------------
// Main Component: Carousel Root
// ------------------------------------------------------------------
type CarouselProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  /**
   * Whether the slides behind are translucent. Otherwise they stay opaque, and
   * style their content from `data-distance` with the `slide` group.
   * @default true
   */
  isFaded?: boolean;
};

const partitionCarouselChildren = (
  children: ReactNode[]
): [ReactElement[], ReactNode[]] => {
  const slides: ReactElement[] = [];
  const others: ReactNode[] = [];

  children.forEach((child) => {
    if (
      isValidElement(child) &&
      (child.type === CarouselItem ||
        (child.type as { isCarouselItem?: boolean }).isCarouselItem === true)
    ) {
      slides.push(child);
    } else {
      others.push(child);
    }
  });

  return [slides, others];
};

const CarouselRoot: FC<CarouselProps> = ({
  children,
  className,
  initialIndex = 0,
  onIndexChange,
  isFaded = true,
  ...props
}) => {
  const allChildren = Children.toArray(children);
  const [slides, others] = partitionCarouselChildren(allChildren);
  const totalItems = slides.length;

  // State Management
  const [selectedIndex, setSelectedIndex] = useState<number>(initialIndex);
  const [displayedIndex, setDisplayedIndex] = useState<number>(initialIndex);
  const [containerHeight, setContainerHeight] = useState<number>(0);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  // Drag State
  const [startX, setStartX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const itemHeightsRef = useRef<Map<Element, number>>(new Map());

  // Navigation Logic
  const handleSwitchItem = (diff: number) => {
    if (containerWidth === 0) return;

    // Use container width for the threshold
    const swipeStep = containerWidth / SWIPE_THRESHOLD_DIVISOR;
    const numSwipe = Math.round(diff / swipeStep);

    if (Math.abs(numSwipe) >= 1) {
      const newIndex = displayedIndex - numSwipe;
      const clampedIndex = Math.max(0, Math.min(newIndex, totalItems - 1));

      if (clampedIndex !== selectedIndex) {
        setSelectedIndex(clampedIndex);
        setStartX((prev) => prev + diff);
      }
    }
  };

  const handleNext = () => {
    setSelectedIndex((prev) => Math.min(prev + 1, totalItems - 1));
  };

  const handlePrev = () => {
    setSelectedIndex((prev) => Math.max(prev - 1, 0));
  };

  // Input Handlers
  const handleMouseDown: MouseEventHandler<HTMLDivElement> = (e) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };
  const handleMouseMove: MouseEventHandler<HTMLDivElement> = (e) => {
    if (isDragging) handleSwitchItem(e.clientX - startX);
  };
  const handleDragEnd = () => setIsDragging(false);
  const handleTouchStart: TouchEventHandler<HTMLDivElement> = (e) => {
    setIsDragging(true);
    setStartX(e.touches[0]!.clientX);
  };
  const handleTouchMove: TouchEventHandler<HTMLDivElement> = (e) => {
    if (isDragging) handleSwitchItem(e.touches[0]!.clientX - startX);
  };

  // Effects
  useEffect(() => {
    if (selectedIndex) onIndexChange?.(selectedIndex);
  }, [selectedIndex, onIndexChange]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (selectedIndex !== displayedIndex) {
      interval = setInterval(() => {
        setDisplayedIndex((prev) => {
          if (prev === selectedIndex) {
            clearInterval(interval);
            return prev;
          }
          return prev < selectedIndex ? prev + 1 : prev - 1;
        });
      }, TRANSITION_DELAY_MS);
    }
    return () => clearInterval(interval);
  }, [selectedIndex, displayedIndex]);

  /**
   * Tracks the container width and the height of the tallest slide.
   *
   * The container height is the *output* of this measurement, so the observer
   * must never read geometry back from the DOM: React commits the new inline
   * height between two observer callbacks, and every read after that commit is
   * a forced reflow. `ResizeObserverEntry` already carries the boxes the
   * browser computed during layout, which are free to read.
   */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const items = itemsRef.current.filter((item) => item !== null);
    const itemHeights = itemHeightsRef.current;

    const publishMaxHeight = () => {
      const maxHeight = Math.max(0, ...itemHeights.values());

      if (maxHeight > 0) {
        const nextHeight = maxHeight + CONTAINER_VERTICAL_PADDING_PX;
        setContainerHeight((prev) => (prev === nextHeight ? prev : nextHeight));
      }
    };

    if (typeof ResizeObserver === 'undefined') {
      const initialWidth = container.clientWidth;
      items.forEach((item) => {
        itemHeights.set(item, item.offsetHeight);
      });

      setContainerWidth((prev) =>
        prev === initialWidth ? prev : initialWidth
      );
      publishMaxHeight();
      return;
    }

    const observer = new ResizeObserver((entries) => {
      let heightsChanged = false;

      entries.forEach((entry) => {
        if (entry.target === container) {
          const newWidth = entry.contentRect.width;
          setContainerWidth((prev) => (prev === newWidth ? prev : newWidth));
          return;
        }

        const newHeight = getEntryBlockSize(entry);
        if (itemHeights.get(entry.target) !== newHeight) {
          itemHeights.set(entry.target, newHeight);
          heightsChanged = true;
        }
      });

      if (heightsChanged || itemHeights.size > 0) {
        publishMaxHeight();
      }
    });

    observer.observe(container);
    items.forEach((item) => {
      observer.observe(item);
    });

    return () => {
      observer.disconnect();
      itemHeights.clear();
    };
  }, [totalItems]);

  return (
    <CarouselContext.Provider
      value={{
        selectedIndex,
        setSelectedIndex,
        totalItems,
        handlePrev,
        handleNext,
      }}
    >
      <div
        ref={containerRef}
        className={cn(
          'relative flex w-full cursor-grab items-center overflow-hidden pb-4 transition-[height] duration-300 ease-in-out outline-none select-none focus:ring-0 focus:outline-none active:cursor-grabbing',
          'max-w-350',
          className
        )}
        style={{
          height: containerHeight > 0 ? containerHeight : 'auto',
          minHeight: `${CONTAINER_MIN_HEIGHT_PX}px`,
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleDragEnd}
        role="region"
        aria-label="Carousel"
        {...props}
      >
        {slides.map((child, index) => {
          const distance = Math.abs(index - displayedIndex);

          return (
            // The arrows and dots do the same from the keyboard
            // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- pointer shortcut
            <div
              key={index}
              ref={(el) => {
                itemsRef.current[index] = el;
              }}
              data-distance={distance}
              // FIX 2: Removed isMounted checks and invisible classes.
              // CSS units allow correct SSR rendering.
              className={cn(
                'group/slide absolute left-1/2 -translate-x-1/2 transition-all duration-300 ease-in-out motion-reduce:transition-none',
                'ring-0 outline-none focus:ring-0 focus:ring-offset-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none',
                getCardStyle(distance, isFaded)
              )}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex(index);
              }}
              style={{
                transform: `
                  translateX(${getCardPositionX(
                    index,
                    displayedIndex,
                    containerWidth
                  )})
                  scale(${getCardScale(index, displayedIndex)})
                `,
              }}
            >
              {/* The links of a slide behind the others are out of reach */}
              <div className="contents" inert={index !== selectedIndex}>
                {child}
              </div>
            </div>
          );
        })}

        {others}
      </div>
    </CarouselContext.Provider>
  );
};

export const Carousel = Object.assign(CarouselRoot, {
  Item: CarouselItem,
  Indicators: CarouselIndicators,
});
