import type { FC } from 'react';
import { Skeleton, SkeletonGroup, SkeletonPanel } from '#components/Skeleton';

type PanelRowsProps = { rowCount: number };

/** Label and value lines of a panel. */
const PanelRows: FC<PanelRowsProps> = ({ rowCount }) => (
  <div className="flex flex-col">
    {Array.from({ length: rowCount }, (_, rowIndex) => (
      <div
        // oxlint-disable-next-line react/no-array-index-key -- static placeholder
        key={rowIndex}
        className="flex h-10 items-center justify-between gap-4 border-t border-neutral/10 first:border-t-0"
      >
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3.5 w-16" />
      </div>
    ))}
  </div>
);

/** Placeholder with the layout of `DashboardOverview`. */
export const DashboardOverviewSkeleton: FC = () => (
  <SkeletonGroup className="flex flex-col gap-6 p-6">
    {/* Headline metrics */}
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr]">
      <SkeletonPanel className="col-span-2 gap-2 lg:col-span-1">
        <Skeleton className="my-0.5 h-4 w-24" />
        <Skeleton className="h-9 w-24" />
        <Skeleton className="my-0.5 h-3 w-36" />
      </SkeletonPanel>
      {['locales', 'dictionaries', 'keys'].map((statisticKey) => (
        <SkeletonPanel key={statisticKey} className="gap-2">
          <Skeleton className="my-0.5 h-4 w-20" />
          <Skeleton className="h-6 w-14" />
        </SkeletonPanel>
      ))}
    </div>

    {/* Completion by locale */}
    <SkeletonPanel className="gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="my-0.5 h-4 w-full max-w-lg" />
      </div>
      <div className="flex flex-col">
        {[1, 2, 3, 4, 5].map((localeIndex) => (
          <div
            key={localeIndex}
            className="grid h-12 grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-4 border-t border-neutral/10 first:border-t-0 sm:grid-cols-[minmax(0,14rem)_1fr_6rem_3rem]"
          >
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-1.5 rounded-full" />
            <Skeleton className="ms-auto hidden h-3 w-16 sm:block" />
            <Skeleton className="ms-auto h-4 w-9" />
          </div>
        ))}
      </div>
    </SkeletonPanel>

    {/* Recent activity, team and configuration */}
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[3fr_2fr]">
      <SkeletonPanel>
        <Skeleton className="h-6 w-36" />
        <PanelRows rowCount={5} />
      </SkeletonPanel>
      <SkeletonPanel>
        <Skeleton className="h-6 w-44" />
        <PanelRows rowCount={7} />
      </SkeletonPanel>
    </div>
  </SkeletonGroup>
);
