import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

/** Size (px) and stroke of the circular quota indicator. */
const RING_SIZE = 20;
const RING_STROKE = 2;
const RING_GAP = 0.5;
const RING_CENTER = RING_SIZE / 2;

/** Share of the allowance from which a ring turns to warning. */
const DEFAULT_WARNING_RATIO = 0.8;

/** One quota drawn as a ring. */
export type QuotaRingValue = {
  /** Share of the allowance already used, in `[0, 1]`. */
  usageRatio: number;
  /** Share from which the ring turns to warning. */
  warningRatio?: number;
};

type QuotaRingProps = {
  /** Outer ring. */
  outer: QuotaRingValue;
  /** Optional inner ring, concentric with the outer one. */
  inner?: QuotaRingValue;
};

type RingProps = QuotaRingValue & { radius: number };

const Ring: FC<RingProps> = ({
  usageRatio,
  warningRatio = DEFAULT_WARNING_RATIO,
  radius,
}) => {
  const circumference = 2 * Math.PI * radius;

  return (
    <>
      <circle
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={radius}
        fill="none"
        strokeWidth={RING_STROKE}
        className="stroke-neutral/20"
      />
      <circle
        cx={RING_CENTER}
        cy={RING_CENTER}
        r={radius}
        fill="none"
        strokeWidth={RING_STROKE}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - usageRatio)}
        className={cn(
          'transition-all duration-500',
          usageRatio >= 1
            ? 'stroke-error'
            : usageRatio >= warningRatio
              ? 'stroke-warning'
              : 'stroke-text'
        )}
      />
    </>
  );
};

/**
 * Circular gauge filled with the used share of an allowance. With `inner`,
 * a second quota is drawn concentrically (navbar: AI credits outside,
 * storage inside).
 */
export const QuotaRing: FC<QuotaRingProps> = ({ outer, inner }) => {
  const outerRadius = (RING_SIZE - RING_STROKE) / 2;
  const innerRadius = outerRadius - RING_STROKE - RING_GAP;

  return (
    <svg
      width={RING_SIZE}
      height={RING_SIZE}
      viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
      className="-rotate-90"
      aria-hidden="true"
    >
      <Ring {...outer} radius={outerRadius} />
      {inner && <Ring {...inner} radius={innerRadius} />}
    </svg>
  );
};
