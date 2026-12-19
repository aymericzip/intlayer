import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';

/** How close the usage is to the limit of the plan. */
export type UsageLevel = 'normal' | 'warning' | 'full';

type UsageMeterProps = {
  label: ReactNode;
  value: ReactNode;
  /** Name of the meter for assistive technologies. */
  accessibleLabel: string;
  /** Share of the limit already used, in `[0, 1]`; no bar when unlimited. */
  ratio?: number;
  level?: UsageLevel;
  /** Quiet line under the bar (reset date, breakdown…). */
  footnote?: ReactNode;
  className?: string;
};

const BAR_CLASS_NAMES: Record<UsageLevel, string> = {
  normal: 'bg-text',
  warning: 'bg-warning',
  full: 'bg-error',
};

/**
 * Usage of a plan resource: label and value on one line, then the bar and a
 * footnote. Shared by every quota so that they line up side by side.
 */
export const UsageMeter: FC<UsageMeterProps> = ({
  label,
  value,
  accessibleLabel,
  ratio,
  level = 'normal',
  footnote,
  className,
}) => (
  <div className={cn('flex flex-col gap-2 text-sm', className)}>
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <span className="text-text">{label}</span>
      <span className="font-medium text-text tabular-nums">{value}</span>
    </div>
    {ratio !== undefined && (
      <>
        <meter className="sr-only" aria-label={accessibleLabel} value={ratio} />
        <div
          aria-hidden
          className="h-1.5 w-full overflow-hidden rounded-full bg-neutral/20"
        >
          <div
            className={cn(
              'h-full rounded-full',
              ratio > 0 && 'min-w-1.5',
              BAR_CLASS_NAMES[level]
            )}
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
      </>
    )}
    {footnote && <p className="text-neutral tabular-nums">{footnote}</p>}
  </div>
);
