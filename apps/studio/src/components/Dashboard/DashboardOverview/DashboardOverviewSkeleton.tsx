import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';
import {
  INSIGHTS_COLUMN_CLASS_NAME,
  INSIGHTS_COLUMNS_CLASS_NAME,
  INSIGHTS_PAGE_CLASS_NAME,
  INSIGHTS_SECTION_CLASS_NAME,
} from '../Insights/Insights';
import { StatStripSkeleton } from '../Insights/InsightsSkeleton';

type SectionRowsProps = { rowCount: number };

/** Label and value lines of a section. */
const SectionRows: FC<SectionRowsProps> = ({ rowCount }) => (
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

const COLUMN_CLASS_NAME = cn(
  INSIGHTS_SECTION_CLASS_NAME,
  INSIGHTS_COLUMN_CLASS_NAME
);

/** Placeholder with the layout of `DashboardOverview`. */
export const DashboardOverviewSkeleton: FC = () => (
  <SkeletonGroup className={cn(INSIGHTS_PAGE_CLASS_NAME, 'px-4 py-8 sm:px-10')}>
    {/* Headline metrics */}
    <StatStripSkeleton />

    {/* Completion by locale */}
    <div className={INSIGHTS_SECTION_CLASS_NAME}>
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-7 w-48" />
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
    </div>

    {/* Recent activity, team and configuration */}
    <div className={INSIGHTS_COLUMNS_CLASS_NAME}>
      <div className={COLUMN_CLASS_NAME}>
        <Skeleton className="h-7 w-36" />
        <SectionRows rowCount={5} />
      </div>
      <div className={COLUMN_CLASS_NAME}>
        <Skeleton className="h-7 w-44" />
        <SectionRows rowCount={7} />
      </div>
    </div>
  </SkeletonGroup>
);
