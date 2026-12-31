import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';
import { DictionaryListSkeleton } from '../DictionaryListDashboard/DataTableSkeleton';
import { TagPageLayout } from './TagPageLayout';

const FIELD_ROWS = [
  { key: 'identity', inputClassName: 'h-10 w-full rounded-xl' },
  { key: 'guidance', inputClassName: 'h-24 w-full rounded-xl' },
];

export const TagDetailsSkeleton: FC = () => (
  <TagPageLayout
    title={<Skeleton className="h-4 w-32" />}
    rightContent={<Skeleton className="size-8 rounded-xl" />}
    footer={<Skeleton className="h-9 w-36 rounded-xl" />}
  >
    {FIELD_ROWS.map(({ key, inputClassName }) => (
      <div key={key} className="flex gap-8 px-4 max-md:flex-col md:px-10">
        {['start', 'end'].map((side) => (
          <div key={side} className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className={inputClassName} />
          </div>
        ))}
      </div>
    ))}

    <div className="px-4 md:px-10">
      <Skeleton className="h-7 w-72" />
    </div>
    <DictionaryListSkeleton />
  </TagPageLayout>
);
