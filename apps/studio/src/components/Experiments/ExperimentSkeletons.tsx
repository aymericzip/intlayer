import type { FC } from 'react';
import {
  DataListSkeleton,
  DataTableSkeleton,
} from '#components/Dashboard/DictionaryListDashboard/DataTableSkeleton';
import { FieldSkeleton } from '#components/Dashboard/SettingsSectionLayout/SettingsSkeletons';
import { TabsSkeleton } from '#components/Database/DatabaseSkeletons';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';

/** List of the experiments still loading. */
export const ExperimentListSkeleton: FC = () => (
  <DataListSkeleton
    columnIds={[
      'name',
      'flag',
      'status',
      'goal',
      'exposed',
      'verdict',
      'updated',
      'actions',
    ]}
  />
);

type ExperimentTableSkeletonProps = { columnCount: number; rowCount?: number };

/** Table of an experiment tab still loading. */
export const ExperimentTableSkeleton: FC<ExperimentTableSkeletonProps> = ({
  columnCount,
  rowCount = 4,
}) => (
  <DataTableSkeleton
    className="px-4 md:px-10"
    columnIds={Array.from(
      { length: columnCount },
      (_, columnIndex) => `column-${columnIndex}`
    )}
    rowCount={rowCount}
  />
);

/** Results tab still loading: the verdict, the arms and the chart. */
export const ExperimentResultsSkeleton: FC = () => (
  <div className="flex flex-col gap-10 pb-10">
    <SkeletonGroup className="flex max-w-xl flex-col gap-3 px-4 md:px-10">
      <Skeleton className="h-7 w-72 max-w-full" />
      <Skeleton className="h-2 w-full rounded-full" />
      <Skeleton className="h-4 w-48" />
    </SkeletonGroup>
    <ExperimentTableSkeleton columnCount={6} rowCount={2} />
    <div className="px-4 md:px-10">
      <Skeleton className="h-72 w-full rounded-2xl" />
    </div>
  </div>
);

/** Experiment still loading: its header and its tabs. */
export const ExperimentHeaderSkeleton: FC = () => (
  <div className="flex flex-col gap-4 px-4 md:px-10">
    <SkeletonGroup className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-9 rounded-xl" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <Skeleton className="h-8 w-28 rounded-xl" />
    </SkeletonGroup>
    <div className="border-b border-neutral/20 pb-3">
      <TabsSkeleton />
    </div>
  </div>
);

/** Creation wizard still loading: its steps, its fields and its buttons. */
export const ExperimentWizardSkeleton: FC = () => (
  <SkeletonGroup className="flex flex-1 flex-col">
    <div className="flex flex-col gap-6 px-5 py-4">
      <div className="flex justify-between gap-4">
        {[1, 2, 3, 4, 5].map((stepIndex) => (
          <Skeleton key={stepIndex} className="h-6 w-20" />
        ))}
      </div>
      <Skeleton className="h-4 w-3/4" />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
    </div>
    <div className="flex justify-end gap-3 border-t border-neutral/30 px-5 py-4">
      <Skeleton className="h-8 w-24 rounded-xl" />
      <Skeleton className="h-8 w-24 rounded-xl" />
    </div>
  </SkeletonGroup>
);
