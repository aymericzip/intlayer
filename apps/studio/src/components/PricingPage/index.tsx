import type { GetPricingResult } from '@intlayer/backend-contract/stripe';
import { GridPattern, SquarePattern } from '@intlayer/design-system/pattern';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Period } from './data.content';
import { PricingCarousel } from './PricingCarousel';
import { PricingComparisonTable } from './PricingComparisonTable';
import { PricingServices } from './PricingServices';

const GRID_SIZE = 70;

/** Divides the grid evenly, so that the squares line up with its lines. */
const SQUARE_CELL_SIZE = GRID_SIZE / 5;

type PricingPageProps = {
  pricings?: GetPricingResult['data'];
};

export const PricingPage: FC<PricingPageProps> = ({ pricings }) => {
  const [focusedPeriod, setFocusedPeriod] = useState<Period>(Period.Yearly);
  const { title, periodSwitchLabel, description, loadingError } =
    useIntlayer('pricing');

  return (
    <>
      <div className="relative isolate flex flex-col items-center overflow-x-clip border-b border-neutral/20 pt-16 pb-16 md:pt-24">
        <div className="absolute inset-0 -z-1 overflow-hidden">
          <GridPattern width={GRID_SIZE} height={GRID_SIZE} />
          <SquarePattern
            cellSize={SQUARE_CELL_SIZE}
            className="max-md:hidden"
          />
        </div>

        <h1 className="px-4 text-center text-5xl leading-[1.02] font-medium tracking-[-0.035em] text-balance md:text-7xl">
          {title}
        </h1>
        <p className="mt-6 max-w-3xl px-6 text-center text-lg leading-relaxed text-balance text-neutral">
          {description}
        </p>

        <SwitchSelector
          className="mt-8 mb-6 bg-background"
          itemClassName="px-4"
          choices={[
            {
              content: periodSwitchLabel.lifetime.value,
              value: Period.Lifetime,
            },
            { content: periodSwitchLabel.yearly.value, value: Period.Yearly },
            { content: periodSwitchLabel.monthly.value, value: Period.Monthly },
          ]}
          shape="squircle"
          onChange={setFocusedPeriod}
          value={focusedPeriod}
        />

        {pricings ? (
          <PricingCarousel focusedPeriod={focusedPeriod} pricings={pricings} />
        ) : (
          <p className="text-sm text-neutral">{loadingError}</p>
        )}
      </div>
      <PricingComparisonTable />
      <PricingServices />
    </>
  );
};
