import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';
import { SettingsPageSkeleton } from '../SettingsSectionLayout/SettingsSkeletons';

/** Placeholder with the layout of the settings of a project. */
export const ProjectDetailsSkeleton: FC = () => (
  <SettingsPageSkeleton>
    <div className="flex flex-1 flex-col gap-3">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-7 w-24 rounded-full" />
    </div>
    <div className="flex shrink-0 items-center gap-4">
      <Skeleton className="size-12 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-4 w-28" />
      </div>
    </div>
  </SettingsPageSkeleton>
);
