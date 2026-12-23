import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import {
  Skeleton,
  SkeletonGroup,
  SkeletonPanel,
  SkeletonText,
} from '#components/Skeleton';

/** Placeholder with the layout of `ProfileForm`. */
export const ProfileSkeleton: FC = () => (
  <SkeletonGroup className="flex w-full max-w-6xl flex-col items-center justify-center gap-8">
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      className="w-full flex-row flex-wrap items-center gap-6 p-5"
    >
      <Skeleton className="size-24 shrink-0 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="ms-auto mt-auto flex flex-row gap-2">
        <Skeleton className="h-8 w-44 rounded-xl" />
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>
    </Container>

    <div className="grid w-full grid-cols-1 items-start gap-6 md:grid-cols-2">
      {/* Connected accounts */}
      <SkeletonPanel className="gap-2">
        <Skeleton className="h-5 w-40" />
        <div className="flex flex-col">
          {[1, 2, 3, 4, 5, 6].map((accountIndex) => (
            <div
              key={accountIndex}
              className="flex h-16 items-center gap-3 border-t border-neutral/10 first:border-t-0"
            >
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="ms-auto h-7 w-20 rounded-lg" />
            </div>
          ))}
        </div>
      </SkeletonPanel>

      {/* Two-factor authentication and passkeys */}
      <div className="flex w-full flex-col gap-6">
        {['two-factor', 'passkeys'].map((panelKey) => (
          <SkeletonPanel key={panelKey}>
            <Skeleton className="h-5 w-48" />
            <SkeletonText lines={2} />
            <Skeleton className="h-8 w-36 rounded-xl" />
          </SkeletonPanel>
        ))}
      </div>
    </div>
  </SkeletonGroup>
);
