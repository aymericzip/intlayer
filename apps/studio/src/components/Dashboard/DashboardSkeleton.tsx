import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';

export const DashboardSkeleton: FC = () => (
  <div className="flex h-screen max-h-screen flex-col bg-background">
    {/* Navbar Skeleton */}
    <Container
      className="sticky top-0 z-50 flex w-full shrink-0 flex-col border-b border-neutral/20 bg-background"
      roundedSize="none"
      transparency="full"
    >
      <div className="flex h-16 w-full items-center">
        <div className="flex w-auto shrink-0 items-center gap-2 px-4 md:h-full md:w-80 md:gap-3 md:border-e md:border-neutral/20">
          <Skeleton className="size-6 rounded-md" />
          <div className="flex w-auto items-center gap-3">
            <Skeleton className="size-7 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-md" />
          </div>
        </div>
        <div className="flex flex-1 items-center gap-4 px-4">
          <Skeleton className="h-5 w-32 rounded-md" />
        </div>
        <div className="flex shrink-0 items-center gap-4 px-4">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      </div>
    </Container>

    <div className="flex min-h-0 w-full flex-1">
      {/* Sidebar Skeleton */}
      <div className="hidden w-80 shrink-0 flex-col gap-3 border-e border-neutral/20 p-4 md:flex">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Skeleton key={i} className="h-8 w-full rounded-lg" />
        ))}
      </div>
      {/* Content Skeleton */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background p-10">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-10 w-1/3 rounded-lg" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="aspect-video w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);
