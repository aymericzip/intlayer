import { Button } from '@intlayer/design-system/button';
import { ChevronLeft, ChevronRight } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import {
  type CSSProperties,
  type FC,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { clampPlanIndex } from './pricingCarousel.utils';
import { usePlanArrowKeys } from './usePlanArrowKeys';
import { usePlanDrag } from './usePlanDrag';

/** The cards beside the active one turn toward it, tucked under its edges. */
const CARD_TRANSFORM = [
  'perspective(1600px)',
  'translateX(calc(var(--card-offset) * var(--card-direction) * 92% + var(--drag-offset, 0px)))',
  'rotateY(calc(var(--card-side) * var(--card-direction) * -12deg))',
  'scale(var(--card-scale))',
].join(' ');

/**
 * The three cards spread over about 2.8 times the width of one: from `lg`, 33vw
 * keeps them all on screen. Below, the cards on the sides only peek out.
 */
const CARD_WIDTH = 'w-[min(34rem,88vw)] lg:w-[min(34rem,33vw)]';

type CarouselPlan = {
  key: string;
  title: string;
};

type PlanState = {
  index: number;
  /** Whether the card faces the reader. */
  isActive: boolean;
  /** Brings the card to the center. */
  onSelect: () => void;
};

type PlanCarouselProps<Plan extends CarouselPlan> = {
  plans: Plan[];
  defaultIndex: number;
  renderPlan: (plan: Plan, state: PlanState) => ReactNode;
};

type PlanDotProps = {
  title: string;
  isActive: boolean;
  onSelect: () => void;
};

const PlanDot: FC<PlanDotProps> = ({ title, isActive, onSelect }) => (
  <button
    type="button"
    aria-label={title}
    aria-current={isActive}
    onClick={onSelect}
    className="group flex h-8 cursor-pointer items-center px-1.5"
  >
    <span
      className={cn(
        'h-2 rounded-full transition-all duration-300 motion-reduce:transition-none',
        isActive
          ? 'w-6 bg-foreground'
          : 'w-2 bg-foreground/30 group-hover:bg-foreground/60'
      )}
    />
  </button>
);

/**
 * Carousel of plans, the active one facing the reader. It stops at both ends:
 * the plans always read from the smallest to the largest.
 */
export const PlanCarousel = <Plan extends CarouselPlan>({
  plans,
  defaultIndex,
  renderPlan,
}: PlanCarouselProps<Plan>) => {
  const { title, previousPlan, nextPlan } = useIntlayer('pricing');
  const [activeIndex, setActiveIndex] = useState(defaultIndex);
  const trackRef = useRef<HTMLDivElement>(null);

  const move = (step: number) =>
    setActiveIndex((index) => clampPlanIndex(index + step, plans.length));

  usePlanArrowKeys(trackRef, move);
  const dragHandlers = usePlanDrag({
    trackRef,
    hasPrevious: activeIndex > 0,
    hasNext: activeIndex < plans.length - 1,
    onMove: move,
  });

  return (
    <section
      aria-label={title.value}
      className="flex w-full flex-col items-center gap-8"
    >
      <div
        ref={trackRef}
        className="group/track grid w-full cursor-grab touch-pan-y justify-center overflow-x-clip py-4 select-none [--card-direction:1] data-dragging:cursor-grabbing rtl:[--card-direction:-1]"
        {...dragHandlers}
      >
        {plans.map((plan, index) => {
          const offset = index - activeIndex;
          const isActive = offset === 0;
          const style = {
            '--card-offset': offset,
            '--card-side': Math.sign(offset),
            '--card-scale': isActive ? 1 : 0.92,
            transform: CARD_TRANSFORM,
            // The closer to the active card, the higher in the stack.
            zIndex: plans.length - Math.abs(offset),
          } as CSSProperties;

          return (
            <article
              key={plan.key}
              aria-label={plan.title}
              style={style}
              className={cn(
                'relative transition-transform duration-500 ease-out [grid-area:1/1] group-data-dragging/track:transition-none motion-reduce:transition-none',
                CARD_WIDTH
              )}
              onFocus={({ target }) => {
                // A mouse press also focuses: moving the card then would make
                // the click miss its link.
                if (target.matches(':focus-visible')) setActiveIndex(index);
              }}
            >
              {renderPlan(plan, {
                index,
                isActive,
                onSelect: () => setActiveIndex(index),
              })}
            </article>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="hoverable"
          color="text"
          size="icon-md"
          label={previousPlan.value}
          Icon={ChevronLeft}
          iconClassName="rtl:-scale-x-100"
          disabled={activeIndex === 0}
          onClick={() => move(-1)}
        />
        <div className="flex items-center">
          {plans.map((plan, index) => (
            <PlanDot
              key={plan.key}
              title={plan.title}
              isActive={index === activeIndex}
              onSelect={() => setActiveIndex(index)}
            />
          ))}
        </div>
        <Button
          variant="hoverable"
          color="text"
          size="icon-md"
          label={nextPlan.value}
          Icon={ChevronRight}
          iconClassName="rtl:-scale-x-100"
          disabled={activeIndex === plans.length - 1}
          onClick={() => move(1)}
        />
      </div>
    </section>
  );
};
