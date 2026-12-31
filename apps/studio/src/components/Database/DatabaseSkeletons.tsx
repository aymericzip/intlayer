import { DATA_TABLE_CLASS_NAMES } from '@intlayer/design-system/studio';
import type { FC } from 'react';
import {
  DataListSkeleton,
  DataTableSkeleton,
} from '#components/Dashboard/DictionaryListDashboard/DataTableSkeleton';
import { SettingsCard } from '#components/Dashboard/SettingsSectionLayout';
import {
  Skeleton,
  SkeletonCode,
  SkeletonGroup,
  SkeletonText,
} from '#components/Skeleton';
import type { DatabaseSection } from './DatabaseLayout';

/** Row of `DatabaseTabs` still loading. */
export const TabsSkeleton: FC<{ tabCount?: number }> = ({ tabCount = 4 }) => (
  <SkeletonGroup className="flex gap-1 overflow-hidden">
    {Array.from({ length: tabCount }, (_, tabIndex) => (
      <div
        // oxlint-disable-next-line react/no-array-index-key -- static placeholder
        key={tabIndex}
        className="flex h-10 shrink-0 items-center gap-2 px-3"
      >
        <Skeleton className="size-4" />
        <Skeleton className="h-4 w-20" />
      </div>
    ))}
  </SkeletonGroup>
);

/** List of the database tables still loading. */
export const TableListSkeleton: FC = () => (
  <DataListSkeleton
    columnIds={[
      'selection',
      'name',
      'records',
      'size',
      'version',
      'lastPush',
      'translated',
      'status',
      'actions',
    ]}
  />
);

/** Records of a table still loading, under the toolbar. */
export const RecordGridSkeleton: FC = () => (
  <DataTableSkeleton
    className={DATA_TABLE_CLASS_NAMES.frame}
    columnIds={[
      'selection',
      'id',
      'first',
      'second',
      'third',
      'updatedAt',
      'actions',
    ]}
  />
);

/** Records page still loading: its toolbar and its grid. */
export const RecordsPageSkeleton: FC = () => (
  <div className="flex flex-1 flex-col gap-4">
    <div className="flex items-center gap-2">
      <Skeleton className="h-9 w-full max-w-md rounded-xl max-lg:max-w-none" />
      <Skeleton className="size-9 shrink-0 rounded-xl" />
      <Skeleton className="size-9 shrink-0 rounded-xl" />
      <Skeleton className="ms-auto h-8 w-32 shrink-0 rounded-xl max-sm:hidden" />
    </div>
    <RecordGridSkeleton />
  </div>
);

/** Record form still loading: its title, then a label and a control per field. */
export const RecordFormSkeleton: FC = () => (
  <SkeletonGroup className="flex min-w-0 flex-col gap-4">
    <div className="flex items-center gap-3">
      <Skeleton className="size-9 rounded-xl" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
    <div className="divide-y divide-neutral/15 border-t border-neutral/20">
      {[1, 2, 3, 4, 5].map((fieldIndex) => (
        <div key={fieldIndex} className="flex flex-col gap-3 py-5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);

/** Migrations or versions of a table still loading. */
export const SchemaHistorySkeleton: FC = () => (
  <SkeletonGroup className="flex flex-col gap-2">
    {['first', 'second'].map((entryKey) => (
      <div
        key={entryKey}
        className="flex h-16 items-center justify-between gap-4 rounded-xl border border-neutral/20 px-4"
      >
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-24" />
      </div>
    ))}
  </SkeletonGroup>
);

/** Schema page still loading: its fields, then its TypeScript type. */
export const SchemaPageSkeleton: FC = () => (
  <div className="flex flex-col gap-8 pb-20">
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-6 w-40" />
        <TabsSkeleton tabCount={2} />
      </div>
      <DataTableSkeleton
        columnIds={['name', 'type', 'constraints', 'description']}
        rowCount={6}
      />
    </div>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-6 w-32" />
      <SkeletonCode className="rounded-xl bg-neutral/10 p-5" />
    </div>
  </div>
);

/** Settings page of a table still loading. */
export const TableSettingsSkeleton: FC = () => (
  <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
    <SettingsCard>
      <SkeletonGroup className="flex w-full flex-col gap-4 py-1">
        <Skeleton className="h-6 w-40" />
        <SkeletonText lines={2} />
        <Skeleton className="h-8 w-36 rounded-xl" />
      </SkeletonGroup>
    </SettingsCard>
  </div>
);

/** Placeholder of each section, while the session loads. */
export const DATABASE_SECTION_SKELETONS: Record<DatabaseSection, FC> = {
  tables: TableListSkeleton,
  records: RecordsPageSkeleton,
  schema: SchemaPageSkeleton,
  settings: TableSettingsSkeleton,
};
