import { Table } from '@intlayer/design-system/table';
import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';

type DictionaryListSkeletonProps = {
  showToolBar?: boolean;
};

export const DictionaryListSkeleton: FC<DictionaryListSkeletonProps> = ({
  showToolBar = true,
}) => (
  <div className="flex size-full flex-1 flex-col gap-6 py-4 text-sm text-text/80">
    {/* Toolbar Skeleton */}
    {showToolBar && (
      <div className="flex w-full items-center justify-between gap-4 px-10 pb-2">
        <div className="flex max-w-md flex-1 items-center gap-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="flex items-center gap-1">
            <Skeleton className="size-10 rounded-xl" />
            <Skeleton className="size-10 rounded-xl" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-40 rounded-xl" />
        </div>
      </div>
    )}
    {/* Table Skeleton */}
    <div className="flex w-full flex-1 flex-col overflow-x-auto overflow-y-hidden">
      <div className="mx-10 overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-700">
        <Table className="w-full border-separate border-spacing-0 rounded-lg!">
          <thead>
            <tr className="border-b border-neutral-200 dark:border-neutral-700">
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-4" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-12" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-32" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-12" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-32" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="px-4 py-3">
                <Skeleton className="h-4 w-24" />
              </th>
              <th className="px-4 py-3 text-center">
                <Skeleton className="mx-auto h-4 w-20" />
              </th>
            </tr>
          </thead>
          <tbody>
            {[...Array(10)].map((_, i) => (
              // oxlint-disable-next-line react/no-array-index-key -- Skeletons are static and don't change order
              <tr key={i} className="border-b border-card">
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-4" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-32" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-full min-w-40" />
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-1">
                    <Skeleton className="h-4 w-10 rounded-full" />
                    <Skeleton className="h-4 w-10 rounded-full" />
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1">
                      <Skeleton className="h-4 w-4" />
                      <Skeleton className="h-4 w-12" />
                    </div>
                    <div className="flex items-center gap-1">
                      <Skeleton className="h-4 w-4" />
                      <Skeleton className="h-4 w-12" />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-4">
                  <div className="flex justify-center gap-1">
                    <Skeleton className="h-8 w-8 rounded-lg" />
                    <Skeleton className="h-8 w-8 rounded-lg" />
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>

    {showToolBar && (
      /* Pagination Skeleton */
      <div className="mx-10 flex w-full flex-row items-center justify-between border-t border-neutral-200 pt-4 dark:border-neutral-700">
        <Skeleton className="h-4 w-48" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-40 rounded-xl" />
          <Skeleton className="h-9 w-48 rounded-xl" />
        </div>
      </div>
    )}
  </div>
);
