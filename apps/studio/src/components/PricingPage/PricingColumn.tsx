import { Container } from '@intlayer/design-system/container';
import { Check } from '@intlayer/design-system/icons';
import { Loader } from '@intlayer/design-system/loader';
import { SquarePattern } from '@intlayer/design-system/pattern';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { Link } from '#components/Link/Link';
import { PlanPrice } from './PlanPrice';

type PricingColumnProps = {
  title: string;
  /** Short label beside the title, such as a recommendation. */
  highlight?: ReactNode;
  badge?: ReactNode;
  totalPrice: number;
  basePrice: number;
  isPriceLoading: boolean;
  unit: string;
  period: ReactNode;
  /** Conditions of the price: end of a promotion, licenses left. */
  priceNotes: string[];
  description: ReactNode;
  checkPoints: string[];
  /** Points of the plan below: the ones already in it are toned down. */
  previousCheckPoints?: string[];
  callToActionUrl: string;
  callToActionLabel: string;
  callToActionText: ReactNode;
  /** Replaces the price, for plans on request. */
  priceLabel?: ReactNode;
  /** Whether the card is at the center of the carousel. */
  isActive: boolean;
  /** Brings the card to the center, from a click anywhere on it. */
  onSelect: () => void;
};

export const PricingColumn: FC<PricingColumnProps> = ({
  title,
  highlight,
  badge,
  totalPrice,
  basePrice,
  isPriceLoading,
  unit,
  period,
  priceNotes,
  description,
  checkPoints,
  previousCheckPoints = [],
  callToActionUrl,
  callToActionLabel,
  callToActionText,
  priceLabel,
  isActive,
  onSelect,
}) => (
  <Container
    roundedSize="4xl"
    transparency="none"
    border
    borderColor="neutral"
    className={cn(
      'relative h-full overflow-hidden p-7 transition-colors duration-500 motion-reduce:transition-none sm:p-10',
      isActive ? 'border-foreground!' : 'border-foreground/20!'
    )}
  >
    <SquarePattern
      cellSize={12}
      side="end"
      className={cn(
        'transition-opacity duration-500 motion-reduce:transition-none',
        isActive ? 'opacity-60' : 'opacity-0'
      )}
    />

    <div className="relative">
      <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-3xl font-medium tracking-[-0.035em]">{title}</h2>
        {highlight && (
          <span className="rounded-full bg-foreground px-3 py-1 text-sm font-medium text-background">
            {highlight}
          </span>
        )}
      </div>
      <p className="mt-2 min-h-6 text-base text-neutral">{badge}</p>

      <div className="mt-6 flex min-h-26 flex-col gap-2">
        <Loader isLoading={isPriceLoading}>
          {priceLabel ? (
            <span className="text-4xl font-medium tracking-[-0.035em]">
              {priceLabel}
            </span>
          ) : (
            <>
              <PlanPrice
                totalPrice={totalPrice}
                basePrice={basePrice}
                unit={unit}
              />
              <span className="text-neutral">{period}</span>
              {priceNotes.length > 0 && (
                <ul className="flex flex-col gap-1 text-sm">
                  {priceNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </Loader>
      </div>

      <Link
        label={callToActionLabel}
        to={callToActionUrl}
        signal="pricing_plan_click"
        variant={isActive ? 'button' : 'button-outlined'}
        color="text"
        roundedSize="lg"
        size="lg"
        className="relative z-10 mt-4 w-full justify-center text-center"
      >
        {callToActionText}
      </Link>

      <p className="mt-6 text-base leading-relaxed text-neutral">
        {description}
      </p>

      <ul className="mt-6 flex flex-col gap-3 text-base">
        {checkPoints.map((checkPoint) => (
          <li
            key={checkPoint}
            className={cn(
              'flex items-start gap-3',
              previousCheckPoints.includes(checkPoint) && 'text-neutral'
            )}
          >
            <Check aria-hidden className="mt-1 size-4 shrink-0" />
            {checkPoint}
          </li>
        ))}
      </ul>
    </div>

    {!isActive && (
      <button
        type="button"
        // The dots of the carousel do the same from the keyboard.
        tabIndex={-1}
        aria-label={title}
        className="absolute inset-0 cursor-pointer group-data-dragging/track:cursor-grabbing"
        onClick={onSelect}
      />
    )}
  </Container>
);
