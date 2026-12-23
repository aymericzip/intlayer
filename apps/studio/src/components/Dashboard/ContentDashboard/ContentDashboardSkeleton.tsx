import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';

/** Dictionary editor still loading: its tabs, then its content fields. */
export const ContentDashboardSkeleton: FC = () => (
  <SkeletonGroup className="flex size-full min-h-0 flex-1 flex-col overflow-hidden">
    <div className="flex shrink-0 flex-wrap items-center gap-x-16 gap-y-3 p-3 pb-4">
      {['tabs', 'views'].map((selectorKey) => (
        <div key={selectorKey} className="flex gap-6 px-3 py-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-14" />
        </div>
      ))}
    </div>
    <div className="flex flex-col gap-6 p-6">
      {[1, 2, 3, 4, 5, 6].map((fieldIndex) => (
        <div key={fieldIndex} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
