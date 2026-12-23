import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '~/components/Skeleton/Skeleton';
import type { LibraryChartLayout } from './LibraryChart';

/** Sizes of the bars, in percent, sorted like the real ones. */
const BAR_PERCENTS = [44, 45, 47, 50, 51, 62, 66, 70, 71, 72, 74, 80, 92];

type LibraryChartSkeletonProps = { layout: LibraryChartLayout };

/** `LibraryChart` while its figures load, at the same height. */
export const LibraryChartSkeleton: FC<LibraryChartSkeletonProps> = ({
  layout,
}) =>
  layout === 'columns' ? (
    <div className="overflow-hidden">
      <SkeletonGroup className="flex h-80 min-w-247">
        {BAR_PERCENTS.map((percent) => (
          <div key={percent} className="flex flex-1 flex-col items-center">
            <div className="flex w-full flex-1 items-end justify-center border-b pt-6">
              <Skeleton
                className="w-3/5 max-w-14 rounded-b-none"
                style={{ height: `${percent}%` }}
              />
            </div>
            <Skeleton className="mt-3 mb-1.5 size-6" />
            <div className="flex h-9 w-full justify-center">
              <Skeleton className="h-3 w-3/5" />
            </div>
          </div>
        ))}
      </SkeletonGroup>
    </div>
  ) : (
    <SkeletonGroup>
      {BAR_PERCENTS.map((percent) => (
        <div
          key={percent}
          className="grid h-7 grid-cols-[9.5rem_minmax(0,1fr)_4.5rem] items-center gap-2.5 sm:grid-cols-[12.5rem_minmax(0,1fr)_4.5rem]"
        >
          <Skeleton className="h-3 w-3/4" />
          <Skeleton
            className="h-4 rounded-s-none"
            style={{ width: `${percent}%` }}
          />
          <Skeleton className="ms-auto h-3 w-12" />
        </div>
      ))}
    </SkeletonGroup>
  );
