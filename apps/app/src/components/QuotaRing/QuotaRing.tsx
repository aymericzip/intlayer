import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

/** Size (px) and stroke of the circular quota indicator. */
const RING_SIZE = 16;
const RING_STROKE = 2;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** Share of the allowance from which the ring turns to warning. */
const DEFAULT_WARNING_RATIO = 0.8;

type QuotaRingProps = {
  /** Share of the allowance already used, in `[0, 1]`. */
  usageRatio: number;
  /** Share from which the ring turns to warning. */
  warningRatio?: number;
};

/**
 * Circular gauge filled with the used share of an allowance, shown in the
 * navbar triggers of the AI credits and the storage.
 */
export const QuotaRing: FC<QuotaRingProps> = ({
  usageRatio,
  warningRatio = DEFAULT_WARNING_RATIO,
}) => (
  <svg
    width={RING_SIZE}
    height={RING_SIZE}
    viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
    className="-rotate-90"
    aria-hidden="true"
  >
    <circle
      cx={RING_SIZE / 2}
      cy={RING_SIZE / 2}
      r={RING_RADIUS}
      fill="none"
      strokeWidth={RING_STROKE}
      className="stroke-neutral/20"
    />
    <circle
      cx={RING_SIZE / 2}
      cy={RING_SIZE / 2}
      r={RING_RADIUS}
      fill="none"
      strokeWidth={RING_STROKE}
      strokeLinecap="round"
      strokeDasharray={RING_CIRCUMFERENCE}
      strokeDashoffset={RING_CIRCUMFERENCE * (1 - usageRatio)}
      className={cn(
        'transition-all duration-500',
        usageRatio >= 1
          ? 'stroke-error'
          : usageRatio >= warningRatio
            ? 'stroke-warning'
            : 'stroke-text'
      )}
    />
  </svg>
);
