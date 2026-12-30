import type {
  FunnelStep,
  FunnelStepResult,
} from '@intlayer/backend-contract/analytics';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { cn } from '@intlayer/design-system/utils';
import { type FC, Fragment, type ReactNode, useId } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { FunnelTargetLabel } from './FunnelTargetLabel';
import {
  buildFlowPath,
  FLOW_COLUMN_WIDTH,
  FLOW_HEIGHT,
  findBiggestLoss,
  formatDuration,
  getFlowBand,
  getRate,
} from './funnelUtils';

/** Continuations listed after a step. */
const MAX_LISTED_EXITS = 3;

/** Outline drawn while there is no visit: a shape, not figures. */
const PLACEHOLDER_RATIO = 0.65;

const PERCENT_FORMAT = {
  style: 'percent',
  maximumFractionDigits: 1,
} as const;

/** Visits lost after a step, what they did next, and the time to the next. */
const StepLoss: FC<{
  current: FunnelStepResult;
  next: FunnelStepResult;
  isBiggest: boolean;
}> = ({ current, next, isBiggest }) => {
  const content = useIntlayer('analytics-funnels');
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const lostVisits = current.visits - next.visits;
  const lostRate = getRate(lostVisits, current.visits);

  if (lostRate === null) return null;

  return (
    <div className="flex flex-col gap-2 text-xs text-neutral">
      <p
        className={cn(
          'text-sm font-medium tabular-nums',
          isBiggest ? 'text-error' : 'text-text'
        )}
      >
        {content.lost} {formatNumber(lostVisits)} (
        {formatNumber(lostRate, PERCENT_FORMAT)})
        {isBiggest && (
          <span className="block text-xs">{content.biggestLoss}</span>
        )}
      </p>
      {current.exits.length > 0 && (
        <ul className="flex flex-col gap-1">
          {current.exits
            .slice(0, MAX_LISTED_EXITS)
            .map(({ target, visits }) => (
              <li
                key={target ? `${target.type}:${target.value}` : 'ended'}
                className="flex min-w-0 items-center justify-between gap-2"
              >
                {target ? (
                  <FunnelTargetLabel target={target} />
                ) : (
                  <span>{content.visitEnded}</span>
                )}
                <span className="tabular-nums">{formatNumber(visits)}</span>
              </li>
            ))}
        </ul>
      )}
      {next.medianSeconds !== null && (
        <p>
          {content.medianTime} {formatDuration(next.medianSeconds, locale)}
        </p>
      )}
    </div>
  );
};

/** Shape of the funnel, one column per step, narrowing with the visits. */
const FunnelFlow: FC<{ shares: number[]; isPlaceholder: boolean }> = ({
  shares,
  isPlaceholder,
}) => {
  const gradientId = useId();

  return (
    <svg
      viewBox={`0 0 ${shares.length * FLOW_COLUMN_WIDTH} ${FLOW_HEIGHT}`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full text-text rtl:-scale-x-100"
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId}>
          <stop offset="40%" stopColor="currentColor" stopOpacity={0.22} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      {!isPlaceholder &&
        shares.slice(0, -1).map((share, index) => {
          const { top, bottom } = getFlowBand(share);

          return (
            <rect
              // oxlint-disable-next-line react/no-array-index-key -- one shape per step, in order
              key={index}
              x={index * FLOW_COLUMN_WIDTH}
              y={top}
              width={FLOW_COLUMN_WIDTH}
              height={bottom - top}
              fill={`url(#${gradientId})`}
            />
          );
        })}
      <path
        d={buildFlowPath(shares)}
        vectorEffect="non-scaling-stroke"
        className={
          isPlaceholder
            ? 'fill-neutral/5 stroke-neutral/40 [stroke-dasharray:4_4]'
            : 'fill-[color-mix(in_oklab,var(--color-text)_80%,var(--color-background))]'
        }
      />
    </svg>
  );
};

type FunnelChartProps = {
  steps: FunnelStep[];
  results: FunnelStepResult[];
  /** Whether the figures are those of the previous request, still loading. */
  isStale: boolean;
  /** Shown over the outline while no visit entered the funnel. */
  emptyMessage: ReactNode;
  /** Shorter graph, without the detail of the losses. */
  isCompact?: boolean;
};

/** Read-only graph of a funnel: the visits left and lost at each step. */
export const FunnelChart: FC<FunnelChartProps> = ({
  steps,
  results,
  isStale,
  emptyMessage,
  isCompact = false,
}) => {
  const content = useIntlayer('analytics-funnels');
  const formatNumber = useNumber();
  const resultsById = new Map(results.map((result) => [result.id, result]));
  const visits = steps.map(({ id }) => resultsById.get(id)?.visits ?? 0);
  const enteredVisits = visits[0] ?? 0;
  const isEmpty = enteredVisits === 0;
  const biggestLoss = findBiggestLoss(visits);
  const flowHeightClassName = isCompact ? 'h-40' : 'h-56';
  const shares = visits.map((count, index) =>
    isEmpty ? PLACEHOLDER_RATIO ** index : count / enteredVisits
  );

  return (
    <div className="relative">
      <ScrollFade orientation="horizontal">
        <div
          className={cn('relative transition-opacity', isStale && 'opacity-60')}
          style={{ minWidth: `${steps.length * (isCompact ? 8 : 11)}rem` }}
        >
          <div
            className={cn(
              'absolute inset-x-0',
              flowHeightClassName,
              isEmpty ? 'top-10' : 'top-28'
            )}
          >
            <FunnelFlow shares={shares} isPlaceholder={isEmpty} />
          </div>
          <ol
            className="relative grid"
            style={{
              gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
            }}
          >
            {steps.map((step, index) => {
              const result = resultsById.get(step.id);
              const nextResult = resultsById.get(steps[index + 1]?.id ?? '');
              const rate = getRate(visits[index] ?? 0, enteredVisits);

              return (
                <li
                  key={step.id}
                  className="flex min-w-0 flex-col border-s border-neutral/20"
                >
                  <div
                    className={cn(
                      'flex flex-col gap-1 px-4',
                      isEmpty ? 'h-10' : 'h-28'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="text-xs text-neutral tabular-nums">
                        {index + 1}
                      </span>
                      {step.targets.slice(0, 1).map((target) => (
                        <FunnelTargetLabel key={target.value} target={target} />
                      ))}
                      {step.targets.length > 1 && (
                        <span
                          className="shrink-0 text-xs text-neutral"
                          title={step.targets
                            .map(({ value }) => value)
                            .join(` ${content.or.value} `)}
                        >
                          +{formatNumber(step.targets.length - 1)}
                        </span>
                      )}
                    </div>
                    {!isEmpty && (
                      <Fragment>
                        <span className="text-2xl leading-tight font-medium text-text tabular-nums">
                          {formatNumber(visits[index] ?? 0)}
                        </span>
                        {rate !== null && (
                          <span className="text-sm text-neutral tabular-nums">
                            {formatNumber(rate, PERCENT_FORMAT)}
                          </span>
                        )}
                      </Fragment>
                    )}
                  </div>
                  <div className={flowHeightClassName} aria-hidden />
                  {!isCompact && !isEmpty && result && nextResult && (
                    <div className="px-4 pt-4 pb-2">
                      <StepLoss
                        current={result}
                        next={nextResult}
                        isBiggest={index === biggestLoss}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </ScrollFade>
      {isEmpty && !isStale && (
        <div
          className={cn(
            'pointer-events-none absolute inset-x-0 top-10 flex items-center justify-center p-4',
            flowHeightClassName
          )}
        >
          <div className="flex max-w-md flex-col gap-1 rounded-xl border border-neutral/20 bg-background p-4 text-center text-sm text-neutral">
            {emptyMessage}
          </div>
        </div>
      )}
    </div>
  );
};
