import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { Skeleton, SkeletonGroup } from '#components/Skeleton';
import { SettingsPageSkeleton } from '../SettingsSectionLayout/SettingsSkeletons';

/** Usage gauge of the organization banner. */
const UsageSkeleton: FC = () => (
  <div className="flex min-w-60 flex-1 flex-col gap-3">
    <div className="flex justify-between gap-4">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-20" />
    </div>
    <Skeleton className="h-2 w-full rounded-full" />
    <Skeleton className="h-3 w-40" />
  </div>
);

/** Placeholder with the layout of the settings of an organization. */
export const OrganizationSkeleton: FC = () => (
  <SettingsPageSkeleton>
    <Skeleton className="h-7 w-48" />
    <div className="ms-auto flex items-center gap-4">
      <Skeleton className="h-7 w-20 rounded-full" />
      <Skeleton className="h-4 w-52" />
    </div>
    <div className="flex w-full flex-wrap gap-x-12 gap-y-6 border-t border-neutral/20 pt-6">
      <UsageSkeleton />
      <UsageSkeleton />
    </div>
  </SettingsPageSkeleton>
);

/** Rows of the organization list still loading. */
export const OrganizationRowsSkeleton: FC = () => (
  <Container
    padding="none"
    roundedSize="2xl"
    border
    borderColor="neutral"
    className="overflow-hidden"
  >
    <SkeletonGroup className="flex flex-col divide-y divide-neutral/15">
      {['first', 'second', 'third'].map((rowKey) => (
        <div key={rowKey} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="size-10 shrink-0 rounded-xl" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="ms-auto h-4 w-10" />
          <Skeleton className="size-5" />
        </div>
      ))}
    </SkeletonGroup>
  </Container>
);

/** Organization list still loading: its search, its button and its rows. */
export const OrganizationListSkeleton: FC = () => (
  <div className="mx-auto flex size-full max-w-3xl flex-1 flex-col gap-6">
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <Skeleton className="h-9 w-full max-w-md rounded-xl" />
      <Skeleton className="h-8 w-44 rounded-xl" />
    </div>
    <OrganizationRowsSkeleton />
  </div>
);
