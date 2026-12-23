import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';

/** Placeholder with the layout of `ProjectCard`. */
export const ProjectCardSkeleton: FC = () => (
  <Container
    roundedSize="2xl"
    border
    borderColor="neutral"
    padding="none"
    className="h-full overflow-hidden"
  >
    <Skeleton className="aspect-16/9 w-full shrink-0 rounded-none" />
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 shrink-0 rounded-xl" />
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <Skeleton className="ms-auto size-7 rounded-full" />
    </div>
  </Container>
);
