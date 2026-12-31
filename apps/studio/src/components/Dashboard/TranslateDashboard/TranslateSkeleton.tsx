import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';

type TranslateSkeletonProps = {
  showToolBar?: boolean;
};

export const TranslateSkeleton: FC<TranslateSkeletonProps> = ({
  showToolBar = true,
}) => (
  <div className="relative flex size-full flex-1 flex-col gap-2 overflow-hidden">
    {/* SaveAllButton replacement */}
    {showToolBar && (
      <div className="flex w-full items-center justify-between gap-4 px-4 pt-4 md:px-10">
        <Skeleton className="h-10 w-full max-w-md rounded-lg" />
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>
    )}

    {/* Header Skeleton */}
    {showToolBar && (
      <div className="flex w-full items-center gap-6 border-b border-card px-4 py-2 md:px-10">
        <Skeleton className="size-10 rounded-xl" />
        <Skeleton className="h-6 w-48" />
      </div>
    )}

    {/* Column Headers Skeleton */}
    {showToolBar && (
      <div className="flex w-full shrink-0 items-center overflow-x-hidden bg-background px-4 py-2 md:px-10">
        <div className="flex w-full flex-1 gap-2">
          <Skeleton className="h-5 w-[calc(50%-0.5rem)]" />
          <Skeleton className="h-5 w-[calc(50%-0.5rem)]" />
        </div>
      </div>
    )}

    {/* Content Rows Skeleton */}
    <div className="flex flex-1 flex-col overflow-hidden px-4 md:px-10">
      {[...Array(3)].map((_, i) => (
        <div
          // oxlint-disable-next-line react/no-array-index-key -- Skeletons are static and don't change order
          key={i}
          className="flex flex-col gap-4 border-b border-card/50 py-6"
        >
          <Skeleton className="h-4 w-64" />
          <div className="flex w-full gap-2">
            <Skeleton className="h-32 flex-1 rounded-lg" />
            <Skeleton className="h-32 flex-1 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
