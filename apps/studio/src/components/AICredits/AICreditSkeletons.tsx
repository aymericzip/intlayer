import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';

/** Bar heights of the daily chart, in percent. */
const CHART_BAR_HEIGHTS = [
  35, 60, 45, 20, 70, 85, 55, 30, 40, 65, 90, 50, 25, 45, 75, 60, 35, 55, 80,
  40,
] as const;

/** Credit gauge and per-feature breakdown still loading. */
export const AICreditsSkeleton: FC = () => (
  <SkeletonGroup className="flex w-full flex-col gap-6">
    <div className="flex flex-col gap-3">
      <div className="flex justify-between gap-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-20" />
      </div>
      <Skeleton className="h-2 w-full rounded-full" />
      <Skeleton className="h-3 w-40" />
    </div>
    <div className="flex flex-col gap-3">
      <Skeleton className="h-4 w-28" />
      {['first', 'second', 'third'].map((featureKey) => (
        <div key={featureKey} className="flex flex-col gap-1.5">
          <div className="flex justify-between gap-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);

/** Totals and daily chart of the AI usage report still loading. */
export const AIUsageReportSkeleton: FC = () => (
  <SkeletonGroup className="flex flex-col gap-8">
    <div className="grid grid-cols-3 gap-6">
      {['credits', 'tokens', 'requests'].map((statisticKey) => (
        <div key={statisticKey} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20 max-w-full" />
          <Skeleton className="h-6 w-16" />
        </div>
      ))}
    </div>
    <div className="flex h-40 items-end gap-0.5">
      {CHART_BAR_HEIGHTS.map((height, barIndex) => (
        <Skeleton
          // oxlint-disable-next-line react/no-array-index-key -- static placeholder
          key={barIndex}
          className="flex-1 rounded-t-sm rounded-b-none"
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  </SkeletonGroup>
);
