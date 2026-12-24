import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';
import { SettingsPageSkeleton } from '../SettingsSectionLayout/SettingsSkeletons';

/** Placeholder with the layout of the settings of a project. */
export const ProjectDetailsSkeleton: FC = () => (
  <SettingsPageSkeleton aside={<Skeleton className="h-7 w-16 rounded-full" />}>
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <Skeleton className="h-4 w-52" />
      <Skeleton className="h-4 w-14" />
      <Skeleton className="h-4 w-32" />
    </div>
  </SettingsPageSkeleton>
);
