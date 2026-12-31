import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';
import { AdminDetailLayout } from './AdminDetailLayout';

type AdminDetailSkeletonProps = {
  /** List opened by the back button. */
  returnPath: string;
  fieldCount?: number;
};

/** Admin record still loading: its title and its card of fields. */
export const AdminDetailSkeleton: FC<AdminDetailSkeletonProps> = ({
  returnPath,
  fieldCount = 9,
}) => (
  <AdminDetailLayout
    returnPath={returnPath}
    title={<Skeleton className="h-4 w-32" />}
  >
    <SkeletonGroup>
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
  </AdminDetailLayout>
);
