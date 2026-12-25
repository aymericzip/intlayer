import { cn } from '@intlayer/design-system/utils';
import { type ChangeEvent, type FC, useCallback, useId } from 'react';
import type { PriceDistributionData } from '#/types/reviewer';
import { useFormatPrice } from '#hooks/useFormatPrice';

type PriceRangeSliderProps = {
  globalMin: number;
  globalMax: number;
  minValue: number | undefined;
  maxValue: number | undefined;
  onMinChange: (value: number | undefined) => void;
  onMaxChange: (value: number | undefined) => void;
  distribution?: PriceDistributionData['buckets'];
};

const HISTOGRAM_BARS = 20;

export const PriceRangeSlider: FC<PriceRangeSliderProps> = ({
  globalMin,
  globalMax,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  distribution = [],
}) => {
  const formatPrice = useFormatPrice();
  const minLabelId = useId();
  const maxLabelId = useId();

  const range = globalMax - globalMin || 1;
  const currentMin = minValue ?? globalMin;
  const currentMax = maxValue ?? globalMax;

  const minPercent = ((currentMin - globalMin) / range) * 100;
  const maxPercent = ((currentMax - globalMin) / range) * 100;

  const maxHistCount = distribution.reduce(
    (acc, b) => Math.max(acc, b.count),
    1
  );

  const getBarBuckets = (): Array<{
    id: number;
    heightPct: number;
    inRange: boolean;
  }> => {
    if (distribution.length === 0) {
      return Array.from({ length: HISTOGRAM_BARS }, (_, id) => ({
        id,
        heightPct: 0,
        inRange: false,
      }));
    }

    const step = range / HISTOGRAM_BARS;
    return Array.from({ length: HISTOGRAM_BARS }, (_, id) => {
      const barMin = globalMin + id * step;
      const barMax = globalMin + (id + 1) * step;

      const count = distribution.reduce((sum, b) => {
        const overlap =
          Math.max(0, Math.min(b.max, barMax) - Math.max(b.min, barMin)) /
          (b.max - b.min || 1);
        return sum + b.count * overlap;
      }, 0);

      const inRange = barMax > currentMin && barMin < currentMax;
      return { id, heightPct: (count / maxHistCount) * 100, inRange };
    });
  };

  const bars = getBarBuckets();

  const handleMinChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const price = Number(event.target.value);
      const clamped = Math.min(price, currentMax - 1);
      onMinChange(clamped <= globalMin ? undefined : clamped);
    },
    [currentMax, globalMin, onMinChange]
  );

  const handleMaxChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const price = Number(event.target.value);
      const clamped = Math.max(price, currentMin + 1);
      onMaxChange(clamped >= globalMax ? undefined : clamped);
    },
    [currentMin, globalMax, onMaxChange]
  );

  return (
    <div className="flex flex-col gap-2">
      {/* Histogram */}
      <div
        aria-hidden="true"
        className="flex h-12 items-end gap-px overflow-hidden"
      >
        {bars.map((bar) => (
          <div
            key={bar.id}
            className={cn(
              'flex-1 transition-colors motion-reduce:transition-none',
              bar.inRange ? 'bg-text/60' : 'bg-text/10'
            )}
            style={{ height: `${Math.max(bar.heightPct, 4)}%` }}
          />
        ))}
      </div>

      {/* Dual range track */}
      <div className="relative h-1 rounded-full bg-text/10">
        {/* Filled range */}
        <div
          className="absolute h-full rounded-full bg-text"
          style={{
            insetInlineStart: `${minPercent}%`,
            width: `${maxPercent - minPercent}%`,
          }}
          aria-hidden="true"
        />

        {/* Min thumb */}
        <input
          type="range"
          aria-labelledby={minLabelId}
          className="price-range-thumb absolute inset-0 size-full"
          min={globalMin}
          max={globalMax}
          step={100}
          value={currentMin}
          onChange={handleMinChange}
        />

        {/* Max thumb */}
        <input
          type="range"
          aria-labelledby={maxLabelId}
          className="price-range-thumb absolute inset-0 size-full"
          min={globalMin}
          max={globalMax}
          step={100}
          value={currentMax}
          onChange={handleMaxChange}
        />
      </div>

      {/* Labels */}
      <div className="flex justify-between text-xs text-muted-foreground">
        <span id={minLabelId}>{formatPrice(currentMin)}</span>
        <span id={maxLabelId}>{formatPrice(currentMax)}</span>
      </div>
    </div>
  );
};
