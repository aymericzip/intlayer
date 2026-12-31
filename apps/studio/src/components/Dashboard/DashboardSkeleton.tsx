import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';

/** Widths of the sidebar labels, `true` for an entry nested in the previous. */
const SIDEBAR_ITEMS: { widthClassName: string; isNested?: boolean }[] = [
  { widthClassName: 'w-24' },
  { widthClassName: 'w-20' },
  { widthClassName: 'w-28', isNested: true },
  { widthClassName: 'w-24', isNested: true },
  { widthClassName: 'w-32' },
  { widthClassName: 'w-16' },
  { widthClassName: 'w-28' },
  { widthClassName: 'w-20' },
  { widthClassName: 'w-28' },
];

/** Page of the dashboard still loading: its title, then its content. */
export const DashboardPageSkeleton: FC = () => (
  <SkeletonGroup className="flex min-w-0 flex-1 flex-col">
    <div className="flex h-21 shrink-0 items-center border-b border-neutral/20 px-4 md:px-10">
      <Skeleton className="h-8 w-56" />
    </div>
    <div className="flex flex-col gap-6 px-4 py-6 md:p-10">
      <Skeleton className="h-9 w-full max-w-md rounded-xl max-lg:max-w-none" />
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  </SkeletonGroup>
);

/** Dashboard frame still loading: navbar, sidebar and page title. */
export const DashboardSkeleton: FC = () => (
  <SkeletonGroup className="flex h-screen max-h-screen flex-col overflow-hidden bg-background">
    {/* Navbar */}
    <div className="flex h-16 w-full shrink-0 items-center border-b border-neutral/20">
      <div className="flex shrink-0 items-center gap-2 px-4 md:h-full md:w-[240px] md:border-e md:border-neutral/20">
        <Skeleton className="size-6" />
        <Skeleton className="h-5 w-32" />
      </div>
      <div className="flex flex-1 items-center gap-4 px-4 max-md:hidden">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-5 w-24" />
      </div>
      <div className="ms-auto flex shrink-0 items-center gap-3 px-4">
        <Skeleton className="h-8 w-40 rounded-xl max-md:hidden" />
        <Skeleton className="size-7 rounded-lg" />
        <Skeleton className="size-7 rounded-lg" />
      </div>
    </div>

    <div className="flex min-h-0 w-full flex-1">
      {/* Sidebar */}
      <div className="hidden w-[240px] shrink-0 flex-col gap-1 border-e border-neutral/20 p-4 md:flex">
        {SIDEBAR_ITEMS.map(({ widthClassName, isNested }, itemIndex) => (
          <div
            // oxlint-disable-next-line react/no-array-index-key -- static placeholder
            key={itemIndex}
            className={
              isNested
                ? 'flex h-8 items-center gap-3 ps-8'
                : 'flex h-8 items-center gap-3 px-2'
            }
          >
            <Skeleton className="size-4" />
            <Skeleton className={`h-4 ${widthClassName}`} />
          </div>
        ))}
      </div>

      <DashboardPageSkeleton />
    </div>
  </SkeletonGroup>
);
