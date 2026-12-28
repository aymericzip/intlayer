import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';

/** Admin record still loading: its title and its card of fields. */
export const AdminDetailSkeleton: FC<{ fieldCount?: number }> = ({
  fieldCount = 9,
}) => (
  <SkeletonGroup className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 md:p-8">
    <Skeleton className="h-8 w-48" />
    <Container
      roundedSize="3xl"
      padding="xl"
      border
      borderColor="neutral"
      className="w-full"
    >
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
        {Array.from({ length: fieldCount }, (_, fieldIndex) => (
          // oxlint-disable-next-line react/no-array-index-key -- static placeholder
          <div key={fieldIndex} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-28 max-w-full" />
          </div>
        ))}
      </div>
    </Container>
  </SkeletonGroup>
);
