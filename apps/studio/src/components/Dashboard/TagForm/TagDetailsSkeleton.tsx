import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';
import { DictionaryListSkeleton } from '../DictionaryListDashboard/DataTableSkeleton';
import { TagPageLayout, type TagPageTab } from './TagPageLayout';

const FIELD_ROWS = [
  { key: 'identity', inputClassName: 'h-10 w-full rounded-xl' },
  { key: 'guidance', inputClassName: 'h-24 w-full rounded-xl' },
];

type TagDetailsSkeletonProps = {
  tab: TagPageTab;
};

export const TagDetailsSkeleton: FC<TagDetailsSkeletonProps> = ({ tab }) => (
  <TagPageLayout
    tab={tab}
    title={<Skeleton className="h-4 w-32" />}
    rightContent={<Skeleton className="size-8 rounded-xl" />}
    footer={<Skeleton className="h-9 w-36 rounded-xl" />}
  >
    {tab === 'dictionaries' ? (
      <DictionaryListSkeleton />
    ) : (
      FIELD_ROWS.map(({ key, inputClassName }) => (
        <div key={key} className="flex gap-8 px-4 max-md:flex-col md:px-10">
          {['start', 'end'].map((side) => (
            <div key={side} className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className={inputClassName} />
            </div>
          ))}
        </div>
      ))
    )}
  </TagPageLayout>
);
